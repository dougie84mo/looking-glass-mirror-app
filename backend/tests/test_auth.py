import pytest
from app.services.auth_service import AuthService
from app.services.permission_service import PermissionService, Permission


@pytest.mark.asyncio
async def test_permission_service_owner_has_all_permissions(mock_user):
    """Test that owner role has all permissions."""
    mock_user["role"] = "owner"
    
    assert PermissionService.has_permission(mock_user, Permission.PAIR_DEVICE)
    assert PermissionService.has_permission(mock_user, Permission.FACTORY_RESET)
    assert PermissionService.has_permission(mock_user, Permission.VIEW_BILLING)
    assert PermissionService.has_permission(mock_user, Permission.MANAGE_SUBSCRIPTION)


@pytest.mark.asyncio
async def test_permission_service_staff_limited_permissions(mock_user):
    """Test that staff role has limited permissions."""
    mock_user["role"] = "staff"
    
    assert PermissionService.has_permission(mock_user, Permission.VIEW_DEVICES)
    assert not PermissionService.has_permission(mock_user, Permission.PAIR_DEVICE)
    assert not PermissionService.has_permission(mock_user, Permission.FACTORY_RESET)
    assert not PermissionService.has_permission(mock_user, Permission.VIEW_BILLING)


@pytest.mark.asyncio
async def test_permission_service_can_issue_command():
    """Test command permission checks."""
    owner = {"role": "owner"}
    manager = {"role": "manager"}
    staff = {"role": "staff"}
    
    # Factory reset
    assert PermissionService.can_issue_command(owner, "factory_reset")
    assert not PermissionService.can_issue_command(manager, "factory_reset")
    assert not PermissionService.can_issue_command(staff, "factory_reset")
    
    # Regular commands
    assert PermissionService.can_issue_command(owner, "reboot")
    assert PermissionService.can_issue_command(manager, "reboot")
    assert not PermissionService.can_issue_command(staff, "reboot")


@pytest.mark.asyncio
async def test_permission_service_can_invite_role():
    """Test role invitation permissions."""
    owner = {"role": "owner"}
    manager = {"role": "manager"}
    staff = {"role": "staff"}
    
    # Owner can invite anyone
    assert PermissionService.can_invite_role(owner, "owner")
    assert PermissionService.can_invite_role(owner, "manager")
    assert PermissionService.can_invite_role(owner, "staff")
    
    # Manager can only invite staff
    assert not PermissionService.can_invite_role(manager, "owner")
    assert not PermissionService.can_invite_role(manager, "manager")
    assert PermissionService.can_invite_role(manager, "staff")
    
    # Staff cannot invite anyone
    assert not PermissionService.can_invite_role(staff, "staff")
