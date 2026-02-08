import { User, Role, CommandType, Device } from '../types/models';

export enum Permission {
  VIEW_DEVICES = 'view_devices',
  PAIR_DEVICE = 'pair_device',
  ISSUE_COMMAND = 'issue_command',
  FACTORY_RESET = 'factory_reset',
  VIEW_EMPLOYEES = 'view_employees',
  INVITE_EMPLOYEE = 'invite_employee',
  MANAGE_ROLES = 'manage_roles',
  VIEW_SETTINGS = 'view_settings',
  EDIT_SETTINGS = 'edit_settings',
  EDIT_SERVICES = 'edit_services',
  VIEW_BILLING = 'view_billing',
  MANAGE_SUBSCRIPTION = 'manage_subscription',
}

// Permission matrix by role (matches backend)
const ROLE_PERMISSIONS: Record<Role, Set<Permission>> = {
  owner: new Set([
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
  ]),
  manager: new Set([
    Permission.VIEW_DEVICES,
    Permission.PAIR_DEVICE,
    Permission.ISSUE_COMMAND,
    Permission.VIEW_EMPLOYEES,
    Permission.INVITE_EMPLOYEE,
    Permission.VIEW_SETTINGS,
    Permission.EDIT_SERVICES,
  ]),
  staff: new Set([
    Permission.VIEW_DEVICES,
    Permission.VIEW_SETTINGS,
  ]),
};

export class PermissionService {
  /**
   * Check if user has a specific permission.
   */
  static hasPermission(user: User | null, permission: Permission): boolean {
    if (!user) return false;
    
    const rolePerms = ROLE_PERMISSIONS[user.role];
    return rolePerms?.has(permission) || false;
  }
  
  /**
   * Check if user can access a specific device.
   */
  static canAccessDevice(user: User | null, device: Device): boolean {
    if (!user) return false;
    
    // Check tenant match
    if (user.tenantId !== device.tenantId) return false;
    
    // Owner can access all devices
    if (user.role === 'owner') return true;
    
    // Manager/Staff with location restrictions
    if (user.locationIds.length === 0) {
      // Empty = access all locations
      return true;
    }
    
    // Check if device location is in user's assigned locations
    return device.locationId ? user.locationIds.includes(device.locationId) : false;
  }
  
  /**
   * Check if user can issue a specific command type.
   */
  static canIssueCommand(user: User | null, commandType: CommandType): boolean {
    if (!user) return false;
    
    // Staff cannot issue any commands
    if (user.role === 'staff') return false;
    
    // Factory reset is owner-only
    if (commandType === 'factory_reset') {
      return user.role === 'owner';
    }
    
    // Manager and Owner can issue other commands
    return user.role === 'manager' || user.role === 'owner';
  }
  
  /**
   * Check if user can invite someone with target role.
   */
  static canInviteRole(user: User | null, targetRole: Role): boolean {
    if (!user) return false;
    
    // Staff cannot invite anyone
    if (user.role === 'staff') return false;
    
    // Manager can only invite Staff
    if (user.role === 'manager') {
      return targetRole === 'staff';
    }
    
    // Owner can invite anyone
    return user.role === 'owner';
  }
  
  /**
   * Filter devices based on user's location access.
   */
  static filterDevicesByLocation(user: User | null, devices: Device[]): Device[] {
    if (!user) return [];
    
    // Owner or users with no location restrictions see all
    if (user.role === 'owner' || user.locationIds.length === 0) {
      return devices;
    }
    
    // Filter by assigned locations
    return devices.filter((device) =>
      device.locationId ? user.locationIds.includes(device.locationId) : false
    );
  }
}
