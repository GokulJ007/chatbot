from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional


class MessageSchema(BaseModel):
    """Schema for a single message"""
    id: int
    role: str  # "user" or "assistant"
    content: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class ChatSessionSchema(BaseModel):
    """Schema for chat session with messages"""
    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    messages: List[MessageSchema] = []
    
    class Config:
        from_attributes = True


class ChatSessionSummarySchema(BaseModel):
    """Schema for chat session summary (without messages)"""
    id: int
    title: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class CreateMessageRequest(BaseModel):
    """Request to add a message to a chat"""
    role: str  # "user" or "assistant"
    content: str


class CreateChatRequest(BaseModel):
    """Request to create a new chat"""
    title: Optional[str] = "Untitled Chat"
