from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId
from enum import Enum


class SubscriptionPlan(str, Enum):
    """Subscription plan enumeration."""
    STARTER = "STARTER"
    PRO = "PRO"
    ENTERPRISE = "ENTERPRISE"


class SubscriptionStatus(str, Enum):
    """Subscription status enumeration."""
    ACTIVE = "ACTIVE"
    TRIALING = "TRIALING"
    PAST_DUE = "PAST_DUE"
    CANCELED = "CANCELED"
    UNPAID = "UNPAID"


class BillingPeriod(str, Enum):
    """Billing period enumeration."""
    MONTHLY = "MONTHLY"
    ANNUAL = "ANNUAL"


class Subscription(BaseModel):
    """Subscription model for business billing."""
    id: Optional[str] = Field(default=None, alias="_id")
    business_id: str = Field(..., description="Reference to Business")
    stripe_customer_id: Optional[str] = Field(None, description="Stripe customer ID")
    stripe_subscription_id: Optional[str] = Field(None, description="Stripe subscription ID")
    plan: SubscriptionPlan = Field(..., description="Subscription plan")
    status: SubscriptionStatus = Field(default=SubscriptionStatus.TRIALING)
    billing_period: BillingPeriod = Field(default=BillingPeriod.MONTHLY)
    current_period_start: datetime
    current_period_end: datetime
    cancel_at_period_end: bool = Field(default=False)
    trial_ends_at: Optional[datetime] = Field(None, description="Trial end date")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "tenant_id": "507f1f77bcf86cd799439011",
                "stripe_customer_id": "cus_123456",
                "stripe_subscription_id": "sub_123456",
                "plan": "pro",
                "status": "active",
                "device_limit": 5
            }
        }
