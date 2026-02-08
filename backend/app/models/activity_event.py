from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId
from enum import Enum


class ActivityType(str, Enum):
    """Activity event type enumeration."""
    APPOINTMENT_CREATED = "APPOINTMENT_CREATED"
    APPOINTMENT_COMPLETED = "APPOINTMENT_COMPLETED"
    APPOINTMENT_CANCELLED = "APPOINTMENT_CANCELLED"
    TEAM_MEMBER_JOINED = "TEAM_MEMBER_JOINED"
    CUSTOMER_REVIEW = "CUSTOMER_REVIEW"
    DEVICE_STATUS_CHANGE = "DEVICE_STATUS_CHANGE"
    MILESTONE_REACHED = "MILESTONE_REACHED"
    REVENUE_UPDATE = "REVENUE_UPDATE"


class ActivityEvent(BaseModel):
    """Activity event model for business activity feed."""
    id: Optional[str] = Field(default=None, alias="_id")
    business_id: str = Field(..., description="Reference to Business")
    type: ActivityType = Field(..., description="Type of activity")
    title: str = Field(..., max_length=200, description="Activity title")
    description: Optional[str] = Field(None, max_length=500, description="Detailed description")
    actor_id: Optional[str] = Field(None, description="User who performed the action")
    actor_name: Optional[str] = Field(None, max_length=200, description="Name of actor")
    related_id: Optional[str] = Field(None, description="Related entity ID (appointment, customer, etc.)")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "business_id": "507f1f77bcf86cd799439011",
                "type": "APPOINTMENT_COMPLETED",
                "title": "Sarah Johnson completed a haircut",
                "description": "with Jane Smith (Stylist)",
                "actor_id": "507f1f77bcf86cd799439012",
                "actor_name": "Sarah Johnson",
                "related_id": "507f1f77bcf86cd799439013"
            }
        }
