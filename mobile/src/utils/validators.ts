import { z } from 'zod';

// Business profile validation
export const businessProfileSchema = z.object({
  businessName: z.string().min(1, 'Business name is required').max(200),
  businessType: z.enum(['barber', 'salon', 'spa']),
  logoUrl: z.string().url().optional().or(z.literal('')),
});

// Location validation
export const locationSchema = z.object({
  name: z.string().min(1, 'Location name is required').max(200),
  street: z.string().min(1, 'Street address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().length(2, 'State must be 2 characters'),
  zip: z.string().min(5, 'ZIP code must be at least 5 characters').max(10),
  phoneNumber: z.string().min(10, 'Phone number must be at least 10 digits'),
  timezone: z.string().optional(),
});

// Employee invitation validation
export const inviteEmployeeSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(1, 'Name is required').max(200),
  role: z.enum(['owner', 'manager', 'staff']),
  locationIds: z.array(z.string()).optional(),
});

// Device command validation
export const deviceCommandSchema = z.object({
  deviceId: z.string().min(1, 'Device ID is required'),
  command: z.enum([
    'restart_kiosk',
    'reboot',
    'self_test',
    'maintenance_on',
    'maintenance_off',
    'factory_reset',
  ]),
  reason: z.string().max(500).optional(),
});

// Service validation
export const serviceSchema = z.object({
  name: z.string().min(1, 'Service name is required').max(200),
  price: z.number().min(0, 'Price must be positive'),
  duration: z.number().min(0, 'Duration must be positive'),
  locationId: z.string().optional(),
});
