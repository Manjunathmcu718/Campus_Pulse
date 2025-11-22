from fastapi import APIRouter, HTTPException, Request
from models import AlertModel
from bson import ObjectId

router = APIRouter()

@router.get("/")
async def get_all_alerts(request: Request):
    """
    Get all alerts
    """
    db = request.app.state.db
    alerts = list(db.alerts.find().sort("created_date", -1))
    
    for alert in alerts:
        alert["_id"] = str(alert["_id"])
    
    return alerts

@router.get("/{alert_id}")
async def get_alert_by_id(request: Request, alert_id: str):
    """
    Get a specific alert by ID
    """
    db = request.app.state.db
    
    try:
        alert = db.alerts.find_one({"_id": ObjectId(alert_id)})
        if not alert:
            raise HTTPException(status_code=404, detail="Alert not found")
        
        alert["_id"] = str(alert["_id"])
        return alert
    except:
        raise HTTPException(status_code=400, detail="Invalid alert ID")

@router.put("/{alert_id}")
async def update_alert(request: Request, alert_id: str, update_data: dict):
    """
    Update alert status or add action taken
    """
    db = request.app.state.db
    
    try:
        result = db.alerts.update_one(
            {"_id": ObjectId(alert_id)},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Alert not found")
        
        print(f"✅ Alert {alert_id} updated: {update_data}")
        return {"message": "Alert updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{alert_id}")
async def delete_alert(request: Request, alert_id: str):
    """
    Delete an alert
    """
    db = request.app.state.db
    
    try:
        result = db.alerts.delete_one({"_id": ObjectId(alert_id)})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Alert not found")
        
        return {"message": "Alert deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/category/{category}")
async def get_alerts_by_category(request: Request, category: str):
    """
    Get alerts filtered by category
    """
    db = request.app.state.db
    alerts = list(db.alerts.find({"category": category}).sort("created_date", -1))
    
    for alert in alerts:
        alert["_id"] = str(alert["_id"])
    
    return alerts

@router.get("/status/{status}")
async def get_alerts_by_status(request: Request, status: str):
    """
    Get alerts filtered by status (active, monitoring, resolved)
    """
    db = request.app.state.db
    alerts = list(db.alerts.find({"status": status}).sort("created_date", -1))
    
    for alert in alerts:
        alert["_id"] = str(alert["_id"])
    
    return alerts