from typing import Dict, Any, Optional, List
from enum import Enum


class Permission(str, Enum):
    """Permission enumeration."""
    # Device permissions
    VIEW_DEVICES = "view_devices"
    PAIR_DEVICE = "pair_device"
    ISSUE_COMMAND = "issue_command"
    FACTORY_RESET = "factory_reset"
    
    # Employee permissions
    VIEW_EMPLOYEES = "view_employees"
    INVITE_EMPLOYEE = "invite_employee"
    MANAGE_ROLES = "manage_roles"
    
    # Business settings permissions
    VIEW_SETTINGS = "view_settings"
    EDIT_SETTINGS = "edit_settings"
    EDIT_SERVICES = "edit_services"
    
    # Billing permissions
    VIEW_BILLING = "view_billing"
    MANAGE_SUBSCRIPTION = "manage_subscription"


class PermissionService:
    """
    Permission service for role-based access control (RBAC).
    
    Implements the permission matrix from the plan.
    """
    
    # Permission matrix by role
    ROLE_PERMISSIONS = {
        "owner": {
            Permission.VIEW_DEVICES,
            Permission.PAIR_DEVICE,
            Permission.ISSUE_COMMAND,
            Permission.FACTORY_RESET,
            Permission.VIEW_EMPLOYEES,
            Permission.INVITE_EMPLOYEE,
            Permission.MANAGE_ROLES,
            Permission.VIEW_SETTINGS,
            Permission.EDIT_SETTINGS,
            Permission.EDIT_SERVICES,
            Permission.VIEW_BILLING,
            Permission.MANAGE_SUBSCRIPTION,
        },
        "manager": {
            Permission.VIEW_DEVICES,
            Permission.PAIR_DEVICE,
            Permission.ISSUE_COMMAND,  # Limited to restart/maintenance
            Permission.VIEW_EMPLOYEES,
            Permission.INVITE_EMPLOYEE,  # Can only invite Staff
            Permission.VIEW_SETTINGS,
            Permission.EDIT_SERVICES,
        },
        "staff": {
            Permission.VIEW_DEVICES,
            Permission.VIEW_SETTINGS,
        },
    }
    
    @classmethod
    def has_permission(cls, user: Dict[str, Any], permission: Permission) -> bool:
        """
        Check if user has a specific permission.
        
        Args:
            user: User data
            permission: Permission to check
            
        Returns:
            True if user has permission, False otherwise
        """
        role = user.get("role")
        if not role:
            return False
        
        role_perms = cls.ROLE_PERMISSIONS.get(role, set())
        return permission in role_perms
    
    @classmethod
    def can_access_device(
        cls,
        user: Dict[str, Any],
        device: Dict[str, Any]
    ) -> bool:
        """
        Check if user can access a specific device.
        
        Args:
            user: User data
            device: Device data
            
        Returns:
            True if user can access device, False otherwise
        """
        # Check tenant match
        if user.get("tenant_id") != device.get("tenant_id"):
            return False
        
        # Owner can access all devices
        if user.get("role") == "owner":
            return True
        
        # Manager/Staff with location restrictions
        user_locations = user.get("location_ids", [])
        
        # Empty location_ids = access to all locations
        if not user_locations:
            return True
        
        # Check if device location is in user's assigned locations
        device_location = device.get("location_id")
        return device_location in user_locations
    
    @classmethod
    def can_issue_command(
        cls,
        user: Dict[str, Any],
        command_type: str
    ) -> bool:
        """
        Check if user can issue a specific command type.
        
        Args:
            user: User data
            command_type: Command type (e.g., 'factory_reset')
            
        Returns:
            True if user can issue command, False otherwise
        """
        role = user.get("role")
        
        # Staff cannot issue any commands
        if role == "staff":
            return False
        
        # Factory reset is owner-only
        if command_type == "factory_reset":
            return role == "owner"
        
        # Manager and Owner can issue other commands
        return role in ["manager", "owner"]
    
    @classmethod
    def can_invite_role(
        cls,
        user: Dict[str, Any],
        target_role: str
    ) -> bool:
        """
        Check if user can invite someone with target role.
        
        Args:
            user: User data
            target_role: Role to invite
            
        Returns:
            True if user can invite this role, False otherwise
        """
        user_role = user.get("role")
        
        # Staff cannot invite anyone
        if user_role == "staff":
            return False
        
        # Manager can only invite Staff
        if user_role == "manager":
            return target_role == "staff"
        
        # Owner can invite anyone
        return user_role == "owner"
    
    @classmethod
    def filter_devices_by_location(
        cls,
        user: Dict[str, Any],
        devices: List[Dict[str, Any]]
    ) -> List[Dict[str, Any]]:
        """
        Filter devices based on user's location access.
        
        Args:
            user: User data
            devices: List of devices
            
        Returns:
            Filtered list of devices
        """
        # Owner or users with no location restrictions see all
        if user.get("role") == "owner" or not user.get("location_ids"):
            return devices
        
        # Filter by assigned locations
        user_locations = set(user.get("location_ids", []))
        return [
            device for device in devices
            if device.get("location_id") in user_locations
        ]
    
    @classmethod
    def require_permission(cls, permission: Permission):
        """
        Decorator to require permission for a resolver.
        
        Usage:
            @PermissionService.require_permission(Permission.PAIR_DEVICE)
            async def resolve_pair_device(...):
                ...
        """
        def decorator(func):
            async def wrapper(obj, info, *args, **kwargs):
                context = info.context
                if not context.user:
                    raise Exception("Not authenticated")
                
                if not cls.has_permission(context.user, permission):
                    raise Exception("Insufficient permissions")
                
                return await func(obj, info, *args, **kwargs)
            
            return wrapper
        return decorator
