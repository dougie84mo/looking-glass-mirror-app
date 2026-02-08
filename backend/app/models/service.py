from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId


class Service(BaseModel):
    """Service catalog model for business offerings."""
    id: Optional[str] = Field(default=None, alias="_id")
    business_id: str = Field(..., description="Reference to Business")
    name: str = Field(..., min_length=1, max_length=200, description="Service name")
    description: Optional[str] = Field(None, max_length=1000, description="Service description")
    price: float = Field(..., ge=0.0, description="Service price")
    duration: int = Field(..., ge=0, description="Duration in minutes")
    category: Optional[str] = Field(None, max_length=100, description="Service category")
    is_active: bool = Field(default=True, description="Whether service is available")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "tenant_id": "507f1f77bcf86cd799439011",
                "name": "Haircut",
                "price": 35.00,
                "duration": 30,
                "is_active": True
            }
        }
