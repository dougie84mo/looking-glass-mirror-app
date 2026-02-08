from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId
from enum import Enum


class CommandType(str, Enum):
    """Device command type enumeration."""
    RESTART_KIOSK = "restart_kiosk"
    REBOOT = "reboot"
    SELF_TEST = "self_test"
    MAINTENANCE_ON = "maintenance_on"
    MAINTENANCE_OFF = "maintenance_off"
    FACTORY_RESET = "factory_reset"


class CommandStatus(str, Enum):
    """Command execution status enumeration."""
    PENDING = "pending"
    DELIVERED = "delivered"
    COMPLETED = "completed"
    FAILED = "failed"


class DeviceCommand(BaseModel):
    """Device command model for audit trail."""
    id: Optional[str] = Field(default=None, alias="_id")
    device_id: str  # References Device._id
    issued_by: str  # References User._id
    command: CommandType
    reason: Optional[str] = None
    status: CommandStatus = Field(default=CommandStatus.PENDING)
    delivered_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    error_message: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}
        json_schema_extra = {
            "example": {
                "device_id": "507f1f77bcf86cd799439011",
                "issued_by": "507f1f77bcf86cd799439012",
                "command": "restart_kiosk",
                "reason": "Device not responding",
                "status": "pending"
            }
        }
