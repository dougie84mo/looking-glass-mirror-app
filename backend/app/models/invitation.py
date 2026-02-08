from pydantic import BaseModel, Field, EmailStr
from typing import Optional
from datetime import datetime, timedelta
from bson import ObjectId
from enum import Enum
from app.models.business_membership import BusinessRole


class InvitationStatus(str, Enum):
    """Invitation status enumeration."""
    PENDING = "PENDING"
    ACCEPTED = "ACCEPTED"
    EXPIRED = "EXPIRED"
    REVOKED = "REVOKED"


class Invitation(BaseModel):
    """Invitation model for team member invitations."""
    id: Optional[str] = Field(default=None, alias="_id")
    business_id: str = Field(..., description="Reference to Business")
    inviter_user_id: str = Field(..., description="User who sent the invitation")
    email: EmailStr = Field(..., description="Email of invited person")
    role: BusinessRole = Field(..., description="Role being offered")
    invite_code: str = Field(..., description="9-character invite code (e.g., ABC-123-XYZ)")
    token: str = Field(..., description="Secure token for email links")
    expires_at: datetime = Field(..., description="Expiration timestamp")
    accepted_at: Optional[datetime] = None
    status: InvitationStatus = Field(default=InvitationStatus.PENDING)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    @staticmethod
    def generate_expiry(days: int = 7) -> datetime:
        """Generate expiration datetime (default 7 days from now)."""
        return datetime.utcnow() + timedelta(days=days)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "business_id": "507f1f77bcf86cd799439011",
                "inviter_user_id": "507f1f77bcf86cd799439012",
                "email": "newemployee@example.com",
                "role": "EMPLOYEE",
                "invite_code": "ABC-123-XYZ",
                "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
                "status": "PENDING"
            }
        }
