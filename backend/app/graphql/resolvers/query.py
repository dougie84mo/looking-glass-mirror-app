from ariadne import QueryType, ObjectType
from app.graphql.context import GraphQLContext
from app.db.repositories.user_repo import UserRepository
from app.db.repositories.tenant_repo import TenantRepository
from app.db.repositories.location_repo import LocationRepository
from app.db.repositories.device_repo import DeviceRepository
from app.db.repositories.device_command_repo import DeviceCommandRepository
from typing import Any, Optional

query = QueryType()
user_type = ObjectType("User")


@query.field("viewer")
async def resolve_viewer(obj: Any, info: Any) -> dict:
    """Get current authenticated user."""
    context: GraphQLContext = info.context
    
    if not context.user:
        raise Exception("Not authenticated")
    
    return context.user


@query.field("me")
async def resolve_me(obj: Any, info: Any) -> dict:
    """Get current authenticated user (alias for viewer)."""
    return await resolve_viewer(obj, info)


@query.field("tenant")
async def resolve_tenant(obj: Any, info: Any) -> dict:
    """Get current user's tenant."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        raise Exception("Not authenticated")
    
    tenant_repo = TenantRepository(context.db)
    tenant = await tenant_repo.find_by_id(context.tenant_id)
    
    if not tenant:
        raise Exception("Tenant not found")
    
    return tenant


@query.field("locations")
async def resolve_locations(obj: Any, info: Any) -> list:
    """Get locations for current tenant."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        raise Exception("Not authenticated")
    
    location_repo = LocationRepository(context.db)
    locations = await location_repo.find_by_tenant(context.tenant_id, active_only=False)
    
    return locations


@query.field("devices")
async def resolve_devices(
    obj: Any,
    info: Any,
    businessId: Optional[str] = None,
    locationId: Optional[str] = None,
    status: Optional[str] = None
) -> list:
    """Get devices for current tenant/business."""
    context: GraphQLContext = info.context
    
    if not context.user:
        raise Exception("Not authenticated")
    
    # Use businessId if provided, otherwise fall back to legacy tenant_id
    target_id = businessId or context.tenant_id
    
    if not target_id:
        # User is authenticated but has no business context - return empty
        return []
    
    device_repo = DeviceRepository(context.db)
    
    if locationId:
        devices = await device_repo.find_by_location(locationId, status)
    else:
        devices = await device_repo.find_by_tenant(target_id, status)
    
    return devices


@query.field("device")
async def resolve_device(obj: Any, info: Any, id: str) -> Optional[dict]:
    """Get single device by ID."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        raise Exception("Not authenticated")
    
    device_repo = DeviceRepository(context.db)
    device = await device_repo.find_by_id(id)
    
    if not device:
        raise Exception("Device not found")
    
    if device.get("tenant_id") != context.tenant_id:
        raise Exception("Device not found")
    
    return device


@query.field("employees")
async def resolve_employees(obj: Any, info: Any, businessId: Optional[str] = None) -> list:
    """Get employees for current tenant/business."""
    context: GraphQLContext = info.context
    
    if not context.user:
        raise Exception("Not authenticated")
    
    # Use businessId if provided, otherwise fall back to legacy tenant_id
    target_id = businessId or context.tenant_id
    
    if not target_id:
        # User is authenticated but has no business context - return empty
        return []
    
    user_repo = UserRepository(context.db)
    employees = await user_repo.find_by_tenant(target_id)
    
    return employees


@query.field("services")
async def resolve_services(obj: Any, info: Any, locationId: Optional[str] = None) -> list:
    """Get services for current tenant."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        raise Exception("Not authenticated")
    
    # TODO: Implement service repository
    return []


@query.field("subscription")
async def resolve_subscription(obj: Any, info: Any) -> dict:
    """Get subscription for current tenant."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        raise Exception("Not authenticated")
    
    # TODO: Implement subscription repository
    return {}


@query.field("deviceCommandHistory")
async def resolve_device_command_history(
    obj: Any,
    info: Any,
    deviceId: str,
    limit: int = 50
) -> list:
    """Get command history for a device."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        raise Exception("Not authenticated")
    
    # Verify device belongs to tenant
    device_repo = DeviceRepository(context.db)
    device = await device_repo.find_by_id(deviceId)
    
    if not device or device.get("tenant_id") != context.tenant_id:
        raise Exception("Device not found")
    
    command_repo = DeviceCommandRepository(context.db)
    commands = await command_repo.find_by_device(deviceId, limit)
    
    return commands


@user_type.field("businesses")
async def resolve_user_businesses(user: dict, info: Any) -> list:
    """Resolve businesses for a user via BusinessMembership."""
    context: GraphQLContext = info.context
    
    # TODO: Implement BusinessMembershipRepository and query
    # For now, return empty array to allow login to work
    # Once implemented:
    # membership_repo = BusinessMembershipRepository(context.db)
    # memberships = await membership_repo.find_by_user(user["id"])
    # return memberships
    
    return []
