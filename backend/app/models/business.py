from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId
from enum import Enum


class BusinessType(str, Enum):
    """Business type enumeration."""
    BARBER = "BARBER"
    SALON = "SALON"
    SPA = "SPA"


class BusinessSettings(BaseModel):
    """Business settings."""
    tax_rate: float = Field(default=0.0, ge=0.0, le=1.0)
    tip_presets: list[float] = Field(default=[0.15, 0.18, 0.20])
    receipt_footer: str = Field(default="Thank you for your business!")
    portfolio_retention_days: int = Field(default=90, ge=0)


class Business(BaseModel):
    """Business model (formerly Tenant) with multi-tenant support."""
    id: Optional[str] = Field(default=None, alias="_id")
    name: str = Field(..., min_length=1, max_length=200, description="Business name")
    type: BusinessType = Field(..., description="Type of business")
    logo_url: Optional[str] = Field(None, description="URL to business logo")
    description: Optional[str] = Field(None, max_length=1000, description="Business description")
    settings: BusinessSettings = Field(default_factory=BusinessSettings)
    
    # Subscription info
    subscription_id: Optional[str] = Field(None, description="Reference to Subscription")
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Note: Related data accessed via queries:
    # - members: BusinessMembership.find(business_id=business.id)
    # - devices: Device.find(business_id=business.id)
    # - locations: Location.find(business_id=business.id)
    # - appointments: Appointment.find(business_id=business.id)
    # - customers: Customer.find(business_id=business.id)
    # - services: Service.find(business_id=business.id)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "name": "Glamour Salon & Spa",
                "type": "SALON",
                "logo_url": "https://example.com/logo.png",
                "description": "Full-service salon and spa"
            }
        }
