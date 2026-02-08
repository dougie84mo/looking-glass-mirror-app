from ariadne import MutationType
from app.graphql.context import GraphQLContext
from app.services.device_service import DeviceService
from app.services.tenant_service import TenantService
from app.services.permission_service import PermissionService, Permission
from app.db.repositories.device_command_repo import DeviceCommandRepository
from app.db.repositories.user_repo import UserRepository
from typing import Any
import secrets

mutation = MutationType()


@mutation.field("createTenant")
async def resolve_create_tenant(obj: Any, info: Any, input: dict) -> dict:
    """Create a new tenant."""
    context: GraphQLContext = info.context
    
    try:
        tenant_service = TenantService(context.db)
        
        tenant = await tenant_service.create_tenant(
            business_name=input["businessName"],
            business_type=input["businessType"],
            logo_url=input.get("logoUrl")
        )
        
        return {
            "success": True,
            "tenant": tenant,
            "errors": []
        }
    except Exception as e:
        return {
            "success": False,
            "tenant": None,
            "errors": [{"code": "ERROR", "message": str(e)}]
        }


@mutation.field("updateTenant")
async def resolve_update_tenant(obj: Any, info: Any, input: dict) -> dict:
    """Update tenant information."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        return {
            "success": False,
            "tenant": None,
            "errors": [{"code": "UNAUTHORIZED", "message": "Not authenticated"}]
        }
    
    # Check permission
    if not PermissionService.has_permission(context.user, Permission.EDIT_SETTINGS):
        return {
            "success": False,
            "tenant": None,
            "errors": [{"code": "INSUFFICIENT_PERMISSIONS", "message": "Insufficient permissions"}]
        }
    
    try:
        tenant_service = TenantService(context.db)
        
        tenant = await tenant_service.update_tenant(
            tenant_id=context.tenant_id,
            business_name=input.get("businessName"),
            business_type=input.get("businessType"),
            logo_url=input.get("logoUrl")
        )
        
        return {
            "success": True,
            "tenant": tenant,
            "errors": []
        }
    except Exception as e:
        return {
            "success": False,
            "tenant": None,
            "errors": [{"code": "ERROR", "message": str(e)}]
        }


@mutation.field("updateBusinessSettings")
async def resolve_update_business_settings(obj: Any, info: Any, input: dict) -> dict:
    """Update business settings."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        return {
            "success": False,
            "tenant": None,
            "errors": [{"code": "UNAUTHORIZED", "message": "Not authenticated"}]
        }
    
    if not PermissionService.has_permission(context.user, Permission.EDIT_SETTINGS):
        return {
            "success": False,
            "tenant": None,
            "errors": [{"code": "INSUFFICIENT_PERMISSIONS", "message": "Insufficient permissions"}]
        }
    
    try:
        tenant_service = TenantService(context.db)
        tenant = await tenant_service.update_business_settings(context.tenant_id, input)
        
        return {
            "success": True,
            "tenant": tenant,
            "errors": []
        }
    except Exception as e:
        return {
            "success": False,
            "tenant": None,
            "errors": [{"code": "ERROR", "message": str(e)}]
        }


@mutation.field("createLocation")
async def resolve_create_location(obj: Any, info: Any, input: dict) -> dict:
    """Create a new location."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        return {
            "success": False,
            "location": None,
            "errors": [{"code": "UNAUTHORIZED", "message": "Not authenticated"}]
        }
    
    if not PermissionService.has_permission(context.user, Permission.EDIT_SETTINGS):
        return {
            "success": False,
            "location": None,
            "errors": [{"code": "INSUFFICIENT_PERMISSIONS", "message": "Insufficient permissions"}]
        }
    
    try:
        tenant_service = TenantService(context.db)
        
        address = {
            "street": input["street"],
            "city": input["city"],
            "state": input["state"],
            "zip": input["zip"]
        }
        
        location = await tenant_service.create_location(
            tenant_id=context.tenant_id,
            name=input["name"],
            address=address,
            phone_number=input["phoneNumber"],
            timezone=input.get("timezone", "America/New_York")
        )
        
        return {
            "success": True,
            "location": location,
            "errors": []
        }
    except Exception as e:
        return {
            "success": False,
            "location": None,
            "errors": [{"code": "ERROR", "message": str(e)}]
        }


@mutation.field("claimDevice")
async def resolve_claim_device(obj: Any, info: Any, input: dict) -> dict:
    """Claim a device to tenant and location."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        return {
            "success": False,
            "device": None,
            "errors": [{"code": "UNAUTHORIZED", "message": "Not authenticated"}]
        }
    
    # Check permission
    if not PermissionService.has_permission(context.user, Permission.PAIR_DEVICE):
        return {
            "success": False,
            "device": None,
            "errors": [{"code": "INSUFFICIENT_PERMISSIONS", "message": "Only Managers/Owners can pair devices"}]
        }
    
    try:
        device_service = DeviceService(context.db)
        
        result = await device_service.claim_device(
            device_id=input["deviceId"],
            provisioning_token=input["provisioningToken"],
            tenant_id=context.tenant_id,
            location_id=input["locationId"],
            device_name=input.get("deviceName")
        )
        
        return result
    except Exception as e:
        return {
            "success": False,
            "device": None,
            "errors": [{"code": "ERROR", "message": str(e)}]
        }


@mutation.field("issueDeviceCommand")
async def resolve_issue_device_command(obj: Any, info: Any, input: dict) -> dict:
    """Issue a command to a device."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        return {
            "success": False,
            "command": None,
            "errors": [{"code": "UNAUTHORIZED", "message": "Not authenticated"}]
        }
    
    # Check if user can issue this command type
    if not PermissionService.can_issue_command(context.user, input["command"]):
        return {
            "success": False,
            "command": None,
            "errors": [{"code": "INSUFFICIENT_PERMISSIONS", "message": "Insufficient permissions for this command"}]
        }
    
    try:
        command_repo = DeviceCommandRepository(context.db)
        
        # Create command record
        command_data = {
            "device_id": input["deviceId"],
            "issued_by": context.user["_id"],
            "command": input["command"],
            "reason": input.get("reason"),
            "status": "pending"
        }
        
        command_id = await command_repo.create(command_data)
        command = await command_repo.find_by_id(command_id)
        
        # TODO: Send command via WebSocket to device
        
        return {
            "success": True,
            "command": command,
            "errors": []
        }
    except Exception as e:
        return {
            "success": False,
            "command": None,
            "errors": [{"code": "ERROR", "message": str(e)}]
        }


@mutation.field("inviteEmployee")
async def resolve_invite_employee(obj: Any, info: Any, input: dict) -> dict:
    """Invite a new employee."""
    context: GraphQLContext = info.context
    
    if not context.tenant_id:
        return {
            "success": False,
            "user": None,
            "errors": [{"code": "UNAUTHORIZED", "message": "Not authenticated"}]
        }
    
    # Check permission
    if not PermissionService.has_permission(context.user, Permission.INVITE_EMPLOYEE):
        return {
            "success": False,
            "user": None,
            "errors": [{"code": "INSUFFICIENT_PERMISSIONS", "message": "Insufficient permissions"}]
        }
    
    # Check if can invite this role
    if not PermissionService.can_invite_role(context.user, input["role"]):
        return {
            "success": False,
            "user": None,
            "errors": [{"code": "INSUFFICIENT_PERMISSIONS", "message": "Cannot invite this role"}]
        }
    
    try:
        user_repo = UserRepository(context.db)
        
        # Generate invite token
        invite_token = secrets.token_urlsafe(32)
        
        # Create user record
        user_data = {
            "tenant_id": context.tenant_id,
            "email": input["email"],
            "name": input["name"],
            "role": input["role"],
            "location_ids": input.get("locationIds", []),
            "oidc_sub": f"invite_{invite_token}",  # Temporary until they accept
            "invite_status": "pending",
            "invite_token": invite_token
        }
        
        user_id = await user_repo.create(user_data)
        user = await user_repo.find_by_id(user_id)
        
        # TODO: Send invite email
        
        return {
            "success": True,
            "user": user,
            "errors": []
        }
    except Exception as e:
        return {
            "success": False,
            "user": None,
            "errors": [{"code": "ERROR", "message": str(e)}]
        }
