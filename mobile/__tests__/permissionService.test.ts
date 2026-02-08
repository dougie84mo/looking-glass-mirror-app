import { PermissionService, Permission } from '../src/services/permissionService';
import { User } from '../src/types/models';

describe('PermissionService', () => {
  const ownerUser: User = {
    id: '1',
    tenantId: 'tenant1',
    email: 'owner@test.com',
    name: 'Owner',
    role: 'owner',
    locationIds: [],
    createdAt: '2024-01-01',
  };
  
  const managerUser: User = {
    id: '2',
    tenantId: 'tenant1',
    email: 'manager@test.com',
    name: 'Manager',
    role: 'manager',
    locationIds: ['loc1'],
    createdAt: '2024-01-01',
  };
  
  const staffUser: User = {
    id: '3',
    tenantId: 'tenant1',
    email: 'staff@test.com',
    name: 'Staff',
    role: 'staff',
    locationIds: ['loc1'],
    createdAt: '2024-01-01',
  };
  
  describe('hasPermission', () => {
    it('should grant owner all permissions', () => {
      expect(PermissionService.hasPermission(ownerUser, Permission.PAIR_DEVICE)).toBe(true);
      expect(PermissionService.hasPermission(ownerUser, Permission.FACTORY_RESET)).toBe(true);
      expect(PermissionService.hasPermission(ownerUser, Permission.VIEW_BILLING)).toBe(true);
    });
    
    it('should limit manager permissions', () => {
      expect(PermissionService.hasPermission(managerUser, Permission.PAIR_DEVICE)).toBe(true);
      expect(PermissionService.hasPermission(managerUser, Permission.FACTORY_RESET)).toBe(false);
      expect(PermissionService.hasPermission(managerUser, Permission.VIEW_BILLING)).toBe(false);
    });
    
    it('should limit staff permissions', () => {
      expect(PermissionService.hasPermission(staffUser, Permission.VIEW_DEVICES)).toBe(true);
      expect(PermissionService.hasPermission(staffUser, Permission.PAIR_DEVICE)).toBe(false);
      expect(PermissionService.hasPermission(staffUser, Permission.ISSUE_COMMAND)).toBe(false);
    });
  });
  
  describe('canIssueCommand', () => {
    it('should allow owner to issue all commands', () => {
      expect(PermissionService.canIssueCommand(ownerUser, 'factory_reset')).toBe(true);
      expect(PermissionService.canIssueCommand(ownerUser, 'reboot')).toBe(true);
    });
    
    it('should not allow manager to factory reset', () => {
      expect(PermissionService.canIssueCommand(managerUser, 'factory_reset')).toBe(false);
      expect(PermissionService.canIssueCommand(managerUser, 'reboot')).toBe(true);
    });
    
    it('should not allow staff to issue any commands', () => {
      expect(PermissionService.canIssueCommand(staffUser, 'reboot')).toBe(false);
      expect(PermissionService.canIssueCommand(staffUser, 'factory_reset')).toBe(false);
    });
  });
  
  describe('canInviteRole', () => {
    it('should allow owner to invite any role', () => {
      expect(PermissionService.canInviteRole(ownerUser, 'owner')).toBe(true);
      expect(PermissionService.canInviteRole(ownerUser, 'manager')).toBe(true);
      expect(PermissionService.canInviteRole(ownerUser, 'staff')).toBe(true);
    });
    
    it('should allow manager to invite only staff', () => {
      expect(PermissionService.canInviteRole(managerUser, 'owner')).toBe(false);
      expect(PermissionService.canInviteRole(managerUser, 'manager')).toBe(false);
      expect(PermissionService.canInviteRole(managerUser, 'staff')).toBe(true);
    });
    
    it('should not allow staff to invite anyone', () => {
      expect(PermissionService.canInviteRole(staffUser, 'staff')).toBe(false);
    });
  });
});
