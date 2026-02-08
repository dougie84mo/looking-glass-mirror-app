from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId
from enum import Enum


class AppointmentStatus(str, Enum):
    """Appointment status enumeration."""
    SCHEDULED = "SCHEDULED"
    CONFIRMED = "CONFIRMED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    NO_SHOW = "NO_SHOW"
    RESCHEDULED = "RESCHEDULED"


class Appointment(BaseModel):
    """Appointment model for booking management."""
    id: Optional[str] = Field(default=None, alias="_id")
    business_id: str = Field(..., description="Reference to Business")
    customer_id: str = Field(..., description="Reference to Customer")
    employee_id: str = Field(..., description="Reference to Employee (User)")
    service_id: str = Field(..., description="Reference to Service")
    location_id: str = Field(..., description="Reference to Location")
    start_time: datetime = Field(..., description="Appointment start time")
    end_time: datetime = Field(..., description="Appointment end time")
    duration: int = Field(..., description="Duration in minutes")
    status: AppointmentStatus = Field(default=AppointmentStatus.SCHEDULED)
    notes: Optional[str] = Field(None, max_length=1000)
    price: float = Field(..., ge=0, description="Service price")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "business_id": "507f1f77bcf86cd799439011",
                "customer_id": "507f1f77bcf86cd799439012",
                "employee_id": "507f1f77bcf86cd799439013",
                "service_id": "507f1f77bcf86cd799439014",
                "location_id": "507f1f77bcf86cd799439015",
                "start_time": "2024-01-15T10:00:00",
                "end_time": "2024-01-15T11:00:00",
                "duration": 60,
                "status": "CONFIRMED",
                "price": 65.00
            }
        }
