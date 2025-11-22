from fastapi import APIRouter, HTTPException, Request
from models import FeedbackModel
from sentiment_analyzer import analyzer
from datetime import datetime
from bson import ObjectId

router = APIRouter()

@router.get("/")
async def get_all_feedback(request: Request):
    """
    Get all feedback entries
    Returns: List of all feedback with sentiment analysis
    """
    db = request.app.state.db
    feedbacks = list(db.feedback.find().sort("created_date", -1))
    
    # Convert ObjectId to string
    for feedback in feedbacks:
        feedback["_id"] = str(feedback["_id"])
    
    return feedbacks

@router.get("/{feedback_id}")
async def get_feedback_by_id(request: Request, feedback_id: str):
    """
    Get a specific feedback by ID
    """
    db = request.app.state.db
    
    try:
        feedback = db.feedback.find_one({"_id": ObjectId(feedback_id)})
        if not feedback:
            raise HTTPException(status_code=404, detail="Feedback not found")
        
        feedback["_id"] = str(feedback["_id"])
        return feedback
    except:
        raise HTTPException(status_code=400, detail="Invalid feedback ID")

@router.post("/")
async def create_feedback(request: Request, feedback: dict):
    """
    Create new feedback with AI-powered sentiment analysis
    
    This endpoint:
    1. Receives student feedback
    2. Analyzes sentiment using NLP
    3. Detects emotions
    4. Determines priority
    5. Extracts keywords
    6. Checks for alert generation
    """
    db = request.app.state.db
    
    print(f"📝 Analyzing feedback: {feedback['content'][:50]}...")
    
    # Perform AI sentiment analysis
    analysis = analyzer.full_analysis(feedback["content"])
    
    print(f"✅ Analysis complete:")
    print(f"   Sentiment: {analysis['sentiment']}")
    print(f"   Emotion: {analysis['emotion']}")
    print(f"   Priority: {analysis['priority']}")
    print(f"   Keywords: {', '.join(analysis['keywords'])}")
    
    # Merge analysis with feedback data
    feedback_data = {
        **feedback,
        **analysis,
        "status": "new",
        "created_date": datetime.utcnow()
    }
    
    # Insert into database
    result = db.feedback.insert_one(feedback_data)
    
    # Check for alert generation
    await check_and_create_alert(db, feedback_data, analysis)
    
    feedback_data["_id"] = str(result.inserted_id)
    return feedback_data

@router.put("/{feedback_id}")
async def update_feedback(request: Request, feedback_id: str, update_data: dict):
    """
    Update existing feedback
    """
    db = request.app.state.db
    
    try:
        result = db.feedback.update_one(
            {"_id": ObjectId(feedback_id)},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Feedback not found")
        
        return {"message": "Feedback updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{feedback_id}")
async def delete_feedback(request: Request, feedback_id: str):
    """
    Delete a feedback entry
    """
    db = request.app.state.db
    
    try:
        result = db.feedback.delete_one({"_id": ObjectId(feedback_id)})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Feedback not found")
        
        return {"message": "Feedback deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


async def check_and_create_alert(db, feedback, analysis):
    """
    Auto-generate alerts for critical feedback
    
    Alert Generation Logic:
    - Priority is critical or high
    - Check if similar alerts exist
    - Create new alert if needed
    - Update affected count for existing alerts
    """
    if analysis["priority"] in ["critical", "high"]:
        print(f"⚠️  High priority feedback detected! Checking for alerts...")
        
        # Check if similar alerts exist
        similar_alerts = list(db.alerts.find({
            "category": feedback["category"],
            "status": {"$in": ["active", "monitoring"]}
        }).limit(1))
        
        if similar_alerts:
            # Update existing alert
            alert = similar_alerts[0]
            db.alerts.update_one(
                {"_id": alert["_id"]},
                {
                    "$inc": {"affected_count": 1},
                    "$addToSet": {"trending_keywords": {"$each": analysis["keywords"]}}
                }
            )
            print(f"📊 Updated existing alert: {alert['title']}")
        else:
            # Create new alert
            alert_data = {
                "title": f"Multiple {feedback['category']} Issues Detected",
                "description": f"Students reporting concerns about {feedback['category'].lower()}. Immediate attention required.",
                "category": feedback["category"],
                "severity": "critical" if analysis["priority"] == "critical" else "warning",
                "affected_count": 1,
                "trending_keywords": analysis["keywords"],
                "status": "active",
                "created_date": datetime.utcnow()
            }
            result = db.alerts.insert_one(alert_data)
            print(f"🚨 Created new alert: {alert_data['title']}")