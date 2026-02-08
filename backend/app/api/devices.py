from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import Optional
from app.db.mongodb import mongodb
from app.db.repositories.device_repo import DeviceRepository
from app.utils.encryption import EncryptionService
from datetime import datetime

router = APIRouter()


class DeviceRegistrationRequest(BaseModel):
    """Device self-registration request."""
    device_id: str
    firmware_version: str
    capabilities: dict


class DeviceRegistrationResponse(BaseModel):
    """Device registration response."""
    success: bool
    message: str
    device_id: str


class DeviceHealthRequest(BaseModel):
    """Device health metrics update."""
    cpu_usage: float
    memory_usage: float
    storage_usage: float
    uptime: int


@router.post("/register", response_model=DeviceRegistrationResponse)
async def register_device(request: DeviceRegistrationRequest):
    """
    Device self-registration endpoint.
    
    Devices call this on first boot to register with the cloud.
    """
    device_repo = DeviceRepository(mongodb.get_database())
    
    # Check if device already exists
    existing = await device_repo.find_by_device_id(request.device_id)
    
    if existing:
        return DeviceRegistrationResponse(
            success=True,
            message="Device already registered",
            device_id=request.device_id
        )
    
    # Generate key pair for device
    private_key, public_key = EncryptionService.generate_key_pair()
    
    # Create device record (unclaimed)
    device_data = {
        "device_id": request.device_id,
        "tenant_id": None,  # Unclaimed
        "location_id": None,
        "name": f"Smart Mirror {request.device_id[-6:]}",
        "status": "offline",
        "public_key": public_key,
        "firmware_version": request.firmware_version,
        "capabilities": request.capabilities,
        "health": {
            "cpu_usage": 0.0,
            "memory_usage": 0.0,
            "storage_usage": 0.0,
            "uptime": 0,
            "last_seen": datetime.utcnow()
        },
        "registered_at": datetime.utcnow()
    }
    
    await device_repo.create(device_data)
    
    return DeviceRegistrationResponse(
        success=True,
        message="Device registered successfully",
        device_id=request.device_id
    )


@router.post("/{device_id}/health")
async def update_device_health(device_id: str, request: DeviceHealthRequest):
    """
    Update device health metrics.
    
    Devices call this periodically to report health status.
    """
    device_repo = DeviceRepository(mongodb.get_database())
    
    device = await device_repo.find_by_device_id(device_id)
    
    if not device:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device not found"
        )
    
    # Update health metrics
    health_data = {
        "health": {
            "cpu_usage": request.cpu_usage,
            "memory_usage": request.memory_usage,
            "storage_usage": request.storage_usage,
            "uptime": request.uptime,
            "last_seen": datetime.utcnow()
        },
        "status": "online"
    }
    
    await device_repo.update(device["_id"], health_data)
    
    return {"success": True, "message": "Health metrics updated"}


@router.get("/{device_id}/config")
async def get_device_config(device_id: str):
    """
    Get device configuration.
    
    Devices call this after pairing to fetch tenant/location config.
    """
    device_repo = DeviceRepository(mongodb.get_database())
    
    device = await device_repo.find_by_device_id(device_id)
    
    if not device:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device not found"
        )
    
    if not device.get("tenant_id"):
        return {"configured": False, "message": "Device not paired to tenant"}
    
    # TODO: Fetch full tenant/location configuration
    return {
        "configured": True,
        "tenant_id": device.get("tenant_id"),
        "location_id": device.get("location_id"),
        "device_name": device.get("name")
    }
