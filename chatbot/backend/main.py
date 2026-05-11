from fastapi import FastAPI, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from auth import create_access_token, get_current_user, require_role, TokenData, decode_access_token
from roles import Role
from database import engine, get_db, Base
from models import User, ChatSession, Message
from schemas import (
    ChatSessionSchema, ChatSessionSummarySchema, CreateMessageRequest, CreateChatRequest, MessageSchema
)
from mistral_service import get_mistral_response
from datetime import datetime
import os

load_dotenv()

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """Login endpoint - verifies user and sets HttpOnly cookie"""
    user = db.query(User).filter(User.username == form_data.username).first()
    
    if not user or not user.verify_password(form_data.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )
    
    # Create JWT token
    token = create_access_token({
        "sub": user.username,
        "role": user.role.value
    })
    
    # Create response and set HttpOnly cookie
    response = JSONResponse({"message": "Login successful"})
    response.set_cookie(
        "access_token",
        value=token,
        httponly=True,
        secure=False,  # dev environment
        samesite="lax",
        max_age=1800  # 30 minutes
    )
    
    return response


@app.get("/me")
async def get_me(request: Request):
    """Get current user info - protected endpoint"""
    token = request.cookies.get("access_token")
    
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )
    
    token_data = decode_access_token(token)
    if token_data is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
        )
    
    return {
        "username": token_data.username,
        "role": token_data.role
    }


@app.get("/logout")
async def logout():
    """Logout - deletes the cookie"""
    response = JSONResponse({"message": "Logout successful"})
    response.delete_cookie("access_token")
    return response


# ===== Chat History Endpoints =====

@app.post("/chat/new")
async def create_chat(
    request_data: CreateChatRequest,
    current_user: TokenData = Depends(require_role(Role.USER)),
    db: Session = Depends(get_db)
):
    """Create a new chat session"""
    new_chat = ChatSession(
        username=current_user.username,
        title=request_data.title or "Untitled Chat"
    )
    db.add(new_chat)
    db.commit()
    db.refresh(new_chat)
    return ChatSessionSummarySchema.from_orm(new_chat)


@app.get("/chat/list")
async def get_chats(
    current_user: TokenData = Depends(require_role(Role.USER)),
    db: Session = Depends(get_db)
):
    """Get all chat sessions for current user"""
    chats = db.query(ChatSession).filter(
        ChatSession.username == current_user.username
    ).order_by(ChatSession.updated_at.desc()).all()
    return [ChatSessionSummarySchema.from_orm(chat) for chat in chats]


@app.get("/chat/{chat_id}")
async def get_chat(
    chat_id: int,
    current_user: TokenData = Depends(require_role(Role.USER)),
    db: Session = Depends(get_db)
):
    """Get a specific chat with all its messages"""
    chat = db.query(ChatSession).filter(
        ChatSession.id == chat_id,
        ChatSession.username == current_user.username
    ).first()
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    return ChatSessionSchema.from_orm(chat)


@app.post("/chat/{chat_id}/message")
async def add_message(
    chat_id: int,
    message_data: CreateMessageRequest,
    current_user: TokenData = Depends(require_role(Role.USER)),
    db: Session = Depends(get_db)
):
    """Add a message to a chat"""
    # Check if chat exists and belongs to user
    chat = db.query(ChatSession).filter(
        ChatSession.id == chat_id,
        ChatSession.username == current_user.username
    ).first()
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    # Create and save message
    new_message = Message(
        chat_id=chat_id,
        role=message_data.role,
        content=message_data.content
    )
    db.add(new_message)
    chat.updated_at = datetime.utcnow()  # Update chat's updated_at timestamp
    db.commit()
    db.refresh(new_message)
    
    return MessageSchema.from_orm(new_message)


@app.post("/chat/{chat_id}/send")
async def send_message(
    chat_id: int,
    message_data: CreateMessageRequest,
    current_user: TokenData = Depends(require_role(Role.USER)),
    db: Session = Depends(get_db)
):
    """
    Send a message and get AI response from Mistral
    This endpoint handles the complete flow: save user message, get AI response, save AI response
    """
    # Check if chat exists and belongs to user
    chat = db.query(ChatSession).filter(
        ChatSession.id == chat_id,
        ChatSession.username == current_user.username
    ).first()
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    # Save user message
    user_message_obj = Message(
        chat_id=chat_id,
        role="user",
        content=message_data.content
    )
    db.add(user_message_obj)
    db.commit()
    db.refresh(user_message_obj)
    
    # Get conversation history (excluding the message we just added)
    messages = db.query(Message).filter(Message.chat_id == chat_id).all()
    conversation_history = [
        {"role": msg.role, "content": msg.content}
        for msg in messages
    ]
    
    # Get AI response from Mistral
    ai_response = await get_mistral_response(message_data.content, conversation_history[:-1])
    
    # Save AI response
    ai_message_obj = Message(
        chat_id=chat_id,
        role="assistant",
        content=ai_response
    )
    db.add(ai_message_obj)
    chat.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(ai_message_obj)
    
    return {
        "user_message": MessageSchema.from_orm(user_message_obj),
        "ai_response": MessageSchema.from_orm(ai_message_obj)
    }


@app.delete("/chat/{chat_id}")
async def delete_chat(
    chat_id: int,
    current_user: TokenData = Depends(require_role(Role.USER)),
    db: Session = Depends(get_db)
):
    """Delete a chat and all its messages"""
    chat = db.query(ChatSession).filter(
        ChatSession.id == chat_id,
        ChatSession.username == current_user.username
    ).first()
    
    if not chat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat not found"
        )
    
    db.delete(chat)
    db.commit()
    
    return {"message": "Chat deleted successfully"}


@app.get("/chat")
async def chat(current_user: TokenData = Depends(require_role(Role.USER))):
    """Chat endpoint - requires USER role"""
    return {
        "message": f"Welcome to chat, {current_user.username}!",
        "username": current_user.username,
        "role": current_user.role
    }


@app.get("/admin/users")
async def admin_users(
    current_user: TokenData = Depends(require_role(Role.ADMIN)),
    db: Session = Depends(get_db)
):
    """Admin endpoint - requires ADMIN role"""
    users = db.query(User).all()
    return {
        "message": f"Admin panel accessed by {current_user.username}",
        "users": [{"username": user.username, "role": user.role.value} for user in users],
        "admin_username": current_user.username
    }
