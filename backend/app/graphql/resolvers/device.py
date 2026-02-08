from ariadne import ObjectType
from app.db.repositories.location_repo import LocationRepository
from typing import Any

device_type = ObjectType("Device")


@device_type.field("id")
def resolve_device_id(device: dict, info: Any) -> str:
    """Resolve device ID field."""
    return device.get("id") or device.get("_id")


@device_type.field("status")
def resolve_device_status(device: dict, info: Any) -> str:
    """Resolve device status - convert to uppercase for GraphQL enum."""
    status = device.get("status", "offline")
    return status.upper()


@device_type.field("location")
async def resolve_device_location(device: dict, info: Any):
    """Resolve device location."""
    location_id = device.get("location_id")
    if not location_id:
        return None
    
    from app.db.mongodb import mongodb
    location_repo = LocationRepository(mongodb.get_database())
    location = await location_repo.find_by_id(location_id)
    
    return location
