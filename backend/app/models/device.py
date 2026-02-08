from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId
from enum import Enum


class DeviceStatus(str, Enum):
    """Device status enumeration."""
    ONLINE = "online"
    OFFLINE = "offline"
    MAINTENANCE = "maintenance"
    ERROR = "error"


class DeviceCapabilities(BaseModel):
    """Device hardware capabilities."""
    camera: bool = Field(default=True)
    touchscreen: bool = Field(default=True)
    nfc: bool = Field(default=False)


class DeviceHealth(BaseModel):
    """Device health metrics."""
    cpu_usage: float = Field(default=0.0, ge=0.0, le=100.0)
    memory_usage: float = Field(default=0.0, ge=0.0, le=100.0)
    storage_usage: float = Field(default=0.0, ge=0.0, le=100.0)
    uptime: int = Field(default=0, ge=0)  # Seconds
    last_seen: datetime = Field(default_factory=datetime.utcnow)


class Device(BaseModel):
    """Smart Mirror device model."""
    id: Optional[str] = Field(default=None, alias="_id")
    device_id: str = Field(min_length=1, max_length=100)  # Unique hardware ID
    tenant_id: Optional[str] = None  # Null = unclaimed
    location_id: Optional[str] = None
    name: str = Field(default="Smart Mirror")
    status: DeviceStatus = Field(default=DeviceStatus.OFFLINE)
    public_key: str  # For encrypted commands
    firmware_version: str = Field(default="1.0.0")
    capabilities: DeviceCapabilities = Field(default_factory=DeviceCapabilities)
    health: DeviceHealth = Field(default_factory=DeviceHealth)
    claimed_at: Optional[datetime] = None
    registered_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "device_id": "SM-ABC123DEF456",
                "name": "Mirror 1",
                "tenant_id": "507f1f77bcf86cd799439011",
                "location_id": "507f1f77bcf86cd799439012",
                "status": "online",
                "firmware_version": "2.1.4"
            }
        }
