"""Data models for Smart Mirror backend."""

# Legacy models (Tenant kept for backward compatibility)
from app.models.tenant import Tenant, TenantSettings
from app.models.location import Location, Address
from app.models.device import Device, DeviceStatus, DeviceCapabilities, DeviceHealth
from app.models.device_command import DeviceCommand, CommandType, CommandStatus

# User and multi-tenancy models
from app.models.user import User, Role, InviteStatus
from app.models.business import Business, BusinessType, BusinessSettings
from app.models.business_membership import BusinessMembership, BusinessRole

# Subscription models
from app.models.subscription import (
    Subscription, 
    SubscriptionPlan, 
    SubscriptionStatus,
    BillingPeriod
)

# Service models
from app.models.service import Service

# Appointment and customer models
from app.models.appointment import Appointment, AppointmentStatus
from app.models.customer import Customer

# Invitation models
from app.models.invitation import Invitation, InvitationStatus

# Activity models
from app.models.activity_event import ActivityEvent, ActivityType

__all__ = [
    # Legacy
    "Tenant",
    "TenantSettings",
    "Location",
    "Address",
    # User
    "User",
    "Role",
    "InviteStatus",
    # Business & Multi-tenancy
    "Business",
    "BusinessType",
    "BusinessSettings",
    "BusinessMembership",
    "BusinessRole",
    # Device
    "Device",
    "DeviceStatus",
    "DeviceCapabilities",
    "DeviceHealth",
    "DeviceCommand",
    "CommandType",
    "CommandStatus",
    # Service
    "Service",
    # Subscription
    "Subscription",
    "SubscriptionPlan",
    "SubscriptionStatus",
    "BillingPeriod",
    # Appointment & Customer
    "Appointment",
    "AppointmentStatus",
    "Customer",
    # Invitation
    "Invitation",
    "InvitationStatus",
    # Activity
    "ActivityEvent",
    "ActivityType",
]
