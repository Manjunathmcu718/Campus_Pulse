from fastapi import APIRouter, HTTPException, Request
from models import MessageModel
from datetime import datetime
from bson import ObjectId

router = APIRouter()

@router.get("/{feedback_id}")
async def get_messages(request: Request, feedback_id: str):
    """
    Get all messages for a specific feedback
    Enables public group chat for each feedback item
    """
    db = request.app.state.db
    messages = list(db.messages.find({"feedback_id": feedback_id}).sort("createdAt", 1))
    
    for message in messages:
        message["_id"] = str(message["_id"])
    
    return messages

@router.post("/")
async def create_message(request: Request, message: dict):
    """
    Create a new message in feedback chat
    No authentication required - public chat
    """
    db = request.app.state.db
    
    message_data = {
        "feedback_id": message.get("feedback_id"),
        "sender_name": message.get("sender_name", "Anonymous"),
        "content": message.get("content"),
        "createdAt": datetime.utcnow()
    }
    
    result = db.messages.insert_one(message_data)
    message_data["_id"] = str(result.inserted_id)
    
    print(f"💬 New message from {message_data['sender_name']}: {message_data['content'][:30]}...")
    
    return message_data

@router.get("/{feedback_id}/count")
async def get_message_count(request: Request, feedback_id: str):
    """
    Get total message count for a feedback
    Used to display message indicators
    """
    db = request.app.state.db
    count = db.messages.count_documents({"feedback_id": feedback_id})
    
    return {"count": count}

@router.delete("/{message_id}")
async def delete_message(request: Request, message_id: str):
    """
    Delete a message
    """
    db = request.app.state.db
    
    try:
        result = db.messages.delete_one({"_id": ObjectId(message_id)})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Message not found")
        
        return {"message": "Message deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))