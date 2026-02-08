// User types
export type Role = 'owner' | 'manager' | 'staff';

export interface User {
  id: string;
  tenantId: string;
  email: string;
  name: string;
  role: Role;
  locationIds: string[];
  lastActiveAt?: string;
  createdAt: string;
}

// Tenant types
export type BusinessType = 'barber' | 'salon' | 'spa';
export type SubscriptionPlan = 'starter' | 'pro' | 'enterprise';

export interface TenantSettings {
  taxRate: number;
  tipPresets: number[];
  receiptFooter: string;
  portfolioRetentionDays: number;
}

export interface Tenant {
  id: string;
  businessName: string;
  businessType: BusinessType;
  logoUrl?: string;
  settings: TenantSettings;
  plan: SubscriptionPlan;
  deviceLimit: number;
  createdAt: string;
}

// Location types
export interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
}

export interface Location {
  id: string;
  tenantId: string;
  name: string;
  address: Address;
  phoneNumber: string;
  timezone: string;
  isActive: boolean;
  createdAt: string;
}

// Device types
export type DeviceStatus = 'online' | 'offline' | 'maintenance' | 'error';

export interface DeviceCapabilities {
  camera: boolean;
  touchscreen: boolean;
  nfc: boolean;
}

export interface DeviceHealth {
  cpuUsage: number;
  memoryUsage: number;
  storageUsage: number;
  uptime: number;
  lastSeen: string;
}

export interface Device {
  id: string;
  deviceId: string;
  tenantId?: string;
  locationId?: string;
  name: string;
  status: DeviceStatus;
  publicKey: string;
  firmwareVersion: string;
  capabilities: DeviceCapabilities;
  health: DeviceHealth;
  claimedAt?: string;
  registeredAt: string;
  location?: Location;
}

// Device command types
export type CommandType =
  | 'restart_kiosk'
  | 'reboot'
  | 'self_test'
  | 'maintenance_on'
  | 'maintenance_off'
  | 'factory_reset';

export type CommandStatus = 'pending' | 'delivered' | 'completed' | 'failed';

export interface DeviceCommand {
  id: string;
  deviceId: string;
  issuedBy: string;
  command: CommandType;
  reason?: string;
  status: CommandStatus;
  deliveredAt?: string;
  completedAt?: string;
  errorMessage?: string;
  createdAt: string;
  issuer?: User;
}

// Service types
export interface Service {
  id: string;
  tenantId: string;
  locationId?: string;
  name: string;
  price: number;
  duration: number;
  isActive: boolean;
  createdAt: string;
}

// Subscription types
export interface Subscription {
  id: string;
  tenantId: string;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  plan: SubscriptionPlan;
  status: string;
  deviceLimit: number;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

// QR code data
export interface QRCodeData {
  version: number;
  deviceId: string;
  provisioningToken: string;
  timestamp: number;
  publicKey: string;
  capabilities: DeviceCapabilities;
}
