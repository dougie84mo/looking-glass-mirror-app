from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from enum import Enum


class BusinessType(str, Enum):
    """Business type enumeration."""
    BARBER = "barber"
    SALON = "salon"
    SPA = "spa"


class TenantSettings(BaseModel):
    """Tenant business settings."""
    tax_rate: float = Field(default=0.0, ge=0.0, le=1.0)
    tip_presets: List[float] = Field(default=[0.15, 0.18, 0.20])
    receipt_footer: str = Field(default="Thank you for your business!")
    portfolio_retention_days: int = Field(default=90, ge=0)


class Tenant(BaseModel):
    """Tenant (business) model."""
    id: Optional[str] = Field(default=None, alias="_id")
    business_name: str = Field(min_length=1, max_length=200)
    business_type: BusinessType
    logo_url: Optional[str] = None
    settings: TenantSettings = Field(default_factory=TenantSettings)
    subscription_id: Optional[str] = None
    plan: str = Field(default="starter")
    device_limit: int = Field(default=1, ge=1)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "business_name": "Joe's Barbershop",
                "business_type": "barber",
                "plan": "pro",
                "device_limit": 5
            }
        }
