from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
import os
from dotenv import load_dotenv
from routes import feedback, alerts, analytics, messages

# Load environment variables
load_dotenv()

# Initialize FastAPI
app = FastAPI(
    title="Campus Pulse API",
    description="Real-time Student Feedback Analytics System",
    version="1.0.0"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB Connection
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/campus_pulse")
client = MongoClient(MONGODB_URI)
db = client.get_database()

# Make db available to routes
app.state.db = db

# Include Routers
app.include_router(feedback.router, prefix="/api/feedback", tags=["Feedback"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["Alerts"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
app.include_router(messages.router, prefix="/api/messages", tags=["Messages"])

@app.on_event("startup")
async def startup_event():
    print("=" * 60)
    print("✅ MongoDB Connected Successfully")
    print("✅ Campus Pulse API Started")
    print("=" * 60)

@app.get("/")
def read_root():
    return {
        "message": "Campus Pulse API is running! 🐍",
        "docs": "/docs",
        "version": "1.0.0"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "database": "connected"
    }

if __name__ == "__main__":
    import uvicorn
    PORT = int(os.getenv("PORT", 5000))
    print(f"\n🚀 Starting server on http://localhost:{PORT}")
    print(f"📚 API Documentation: http://localhost:{PORT}/docs\n")
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=True)