from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from enum import Enum


class Role(str, Enum):
    """User role enumeration."""
    OWNER = "OWNER"
    MANAGER = "MANAGER"
    STAFF = "STAFF"


class InviteStatus(str, Enum):
    """Invite status enumeration."""
    PENDING = "pending"
    ACCEPTED = "accepted"


class User(BaseModel):
    """User model - can belong to multiple businesses via BusinessMembership."""
    id: Optional[str] = Field(default=None, alias="_id")
    email: EmailStr
    name: str = Field(min_length=1, max_length=200)
    oidc_sub: str  # Subject from OIDC provider
    last_active_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Note: businesses relationship is handled via BusinessMembership collection
    # Query BusinessMembership.find(user_id=user.id) to get user's businesses
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "tenant_id": "507f1f77bcf86cd799439011",
                "email": "john@example.com",
                "name": "John Doe",
                "role": "manager",
                "location_ids": ["507f1f77bcf86cd799439012"],
                "oidc_sub": "auth0|123456"
            }
        }
