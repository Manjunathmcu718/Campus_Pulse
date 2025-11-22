from fastapi import APIRouter, Request
from collections import Counter
from datetime import datetime, timedelta
import pandas as pd
from typing import List, Dict

router = APIRouter()

@router.get("/dashboard")
async def get_dashboard_stats(request: Request):
    """
    Get comprehensive dashboard statistics
    
    Returns:
    - Total feedback count
    - Sentiment breakdown
    - Active alerts
    - Department statistics
    - Recent trends
    """
    db = request.app.state.db
    
    # Get all feedback
    feedbacks = list(db.feedback.find())
    
    # Calculate basic stats
    total = len(feedbacks)
    positive = len([f for f in feedbacks if f.get("sentiment") == "positive"])
    negative = len([f for f in feedbacks if f.get("sentiment") == "negative"])
    neutral = len([f for f in feedbacks if f.get("sentiment") == "neutral"])
    
    # Active alerts
    active_alerts = db.alerts.count_documents({"status": "active"})
    
    # Department breakdown
    dept_stats = {}
    for f in feedbacks:
        dept = f.get("department", "Unknown")
        dept_stats[dept] = dept_stats.get(dept, 0) + 1
    
    # Category breakdown
    category_stats = {}
    for f in feedbacks:
        cat = f.get("category", "Other")
        category_stats[cat] = category_stats.get(cat, 0) + 1
    
    return {
        "total_feedback": total,
        "positive": positive,
        "negative": negative,
        "neutral": neutral,
        "active_alerts": active_alerts,
        "department_breakdown": dept_stats,
        "category_breakdown": category_stats,
        "sentiment_percentage": {
            "positive": round((positive / total * 100) if total > 0 else 0, 1),
            "negative": round((negative / total * 100) if total > 0 else 0, 1),
            "neutral": round((neutral / total * 100) if total > 0 else 0, 1)
        }
    }

@router.get("/sentiment-trends")
async def get_sentiment_trends(request: Request, days: int = 30):
    """
    Get sentiment trends over time
    Shows daily sentiment distribution for data visualization
    """
    db = request.app.state.db
    
    # Get feedback from last N days
    start_date = datetime.utcnow() - timedelta(days=days)
    feedbacks = list(db.feedback.find({
        "created_date": {"$gte": start_date}
    }))
    
    if len(feedbacks) == 0:
        return []
    
    # Convert to DataFrame for easy analysis
    df = pd.DataFrame(feedbacks)
    df['date'] = pd.to_datetime(df['created_date']).dt.date
    
    # Group by date and sentiment
    trends = df.groupby(['date', 'sentiment']).size().unstack(fill_value=0)
    
    result = []
    for date, row in trends.iterrows():
        result.append({
            "date": str(date),
            "positive": int(row.get('positive', 0)),
            "neutral": int(row.get('neutral', 0)),
            "negative": int(row.get('negative', 0))
        })
    
    return sorted(result, key=lambda x: x['date'])

@router.get("/topics")
async def get_trending_topics(request: Request, limit: int = 30):
    """
    Get trending keywords and topics
    Uses keyword extraction from all feedback
    """
    db = request.app.state.db
    feedbacks = list(db.feedback.find())
    
    # Extract all keywords
    all_keywords = []
    for feedback in feedbacks:
        if 'keywords' in feedback and feedback['keywords']:
            all_keywords.extend(feedback['keywords'])
    
    # Count frequency
    keyword_counts = Counter(all_keywords)
    trending = [
        {"keyword": k, "count": v} 
        for k, v in keyword_counts.most_common(limit)
    ]
    
    return trending

@router.get("/emotion-distribution")
async def get_emotion_distribution(request: Request):
    """
    Get distribution of emotions across all feedback
    """
    db = request.app.state.db
    feedbacks = list(db.feedback.find())
    
    # Count emotions
    emotion_counts = Counter([f.get('emotion', 'neutral') for f in feedbacks])
    
    return [
        {"emotion": emotion, "count": count}
        for emotion, count in emotion_counts.items()
    ]

@router.get("/priority-breakdown")
async def get_priority_breakdown(request: Request):
    """
    Get breakdown of feedback by priority level
    """
    db = request.app.state.db
    feedbacks = list(db.feedback.find())
    
    # Count priorities
    priority_counts = Counter([f.get('priority', 'medium') for f in feedbacks])
    
    return [
        {"priority": priority, "count": count}
        for priority, count in priority_counts.items()
    ]

@router.get("/category-sentiment")
async def get_category_sentiment(request: Request):
    """
    Get sentiment breakdown by category
    Helps identify which areas need most attention
    """
    db = request.app.state.db
    feedbacks = list(db.feedback.find())
    
    # Group by category and sentiment
    category_sentiment = {}
    for f in feedbacks:
        cat = f.get('category', 'Other')
        sent = f.get('sentiment', 'neutral')
        
        if cat not in category_sentiment:
            category_sentiment[cat] = {'positive': 0, 'neutral': 0, 'negative': 0}
        
        category_sentiment[cat][sent] += 1
    
    result = []
    for cat, sentiments in category_sentiment.items():
        result.append({
            "category": cat,
            **sentiments
        })
    
    return result

@router.get("/recent-activity")
async def get_recent_activity(request: Request, limit: int = 20):
    """
    Get recent feedback activity
    Used for activity feed
    """
    db = request.app.state.db
    feedbacks = list(
        db.feedback.find()
        .sort("created_date", -1)
        .limit(limit)
    )
    
    for feedback in feedbacks:
        feedback["_id"] = str(feedback["_id"])
    
    return feedbacks