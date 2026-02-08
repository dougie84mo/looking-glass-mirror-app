from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId
from enum import Enum


class BusinessRole(str, Enum):
    """Business role enumeration for multi-tenant support."""
    OWNER = "OWNER"
    MANAGER = "MANAGER"
    EMPLOYEE = "EMPLOYEE"
    ADMIN = "ADMIN"


class BusinessMembership(BaseModel):
    """Junction model linking users to businesses with roles."""
    id: Optional[str] = Field(default=None, alias="_id")
    user_id: str = Field(..., description="Reference to User")
    business_id: str = Field(..., description="Reference to Business")
    role: BusinessRole
    joined_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "user_id": "507f1f77bcf86cd799439011",
                "business_id": "507f1f77bcf86cd799439012",
                "role": "EMPLOYEE",
                "is_active": True
            }
        }
