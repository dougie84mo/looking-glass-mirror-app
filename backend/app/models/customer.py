from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime
from bson import ObjectId


class Customer(BaseModel):
    """Customer/client model for business management."""
    id: Optional[str] = Field(default=None, alias="_id")
    business_id: str = Field(..., description="Reference to Business")
    name: str = Field(..., min_length=1, max_length=200)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, max_length=20)
    notes: Optional[str] = Field(None, max_length=2000)
    total_appointments: int = Field(default=0, ge=0)
    total_spent: float = Field(default=0.0, ge=0)
    last_visit: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "business_id": "507f1f77bcf86cd799439011",
                "name": "Sarah Johnson",
                "email": "sarah@example.com",
                "phone": "(555) 123-4567",
                "notes": "Prefers morning appointments",
                "total_appointments": 12,
                "total_spent": 840.00
            }
        }
