"""
Service for calling Mistral-7B via Hugging Face Router API using OpenAI client
"""
import os
from typing import List, Dict
from openai import OpenAI

MODEL_ID = "mistralai/Mistral-7B-Instruct-v0.2:featherless-ai"


async def get_mistral_response(user_message: str, conversation_history: List[Dict[str, str]]) -> str:
    """
    Get response from Mistral model via Hugging Face Router API using OpenAI client
    
    Args:
        user_message: The user's current message
        conversation_history: List of previous messages in format [{"role": "user/assistant", "content": "..."}, ...]
    
    Returns:
        The model's response text
    """
    
    try:
        # Initialize OpenAI client with Hugging Face router (inside function so env vars are loaded)
        client = OpenAI(
            base_url="https://router.huggingface.co/v1",
            api_key=os.getenv("HF_TOKEN"),
        )
        
        # Build messages list
        messages = conversation_history + [{"role": "user", "content": user_message}]
        
        # Call Hugging Face Router API via OpenAI client
        completion = client.chat.completions.create(
            model=MODEL_ID,
            messages=messages,
            max_tokens=512,
            temperature=0.7,
            top_p=0.95,
        )
        
        # Extract the response
        response_text = completion.choices[0].message.content
        return response_text if response_text else "I couldn't generate a response."
        
    except Exception as e:
        return f"Error calling Mistral API: {str(e)}"
