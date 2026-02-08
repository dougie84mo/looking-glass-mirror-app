// API Configuration
export const API_URL = process.env.API_URL || 'http://localhost:4000/graphql';
export const WS_URL = process.env.WS_URL || 'ws://localhost:4000/graphql';

// OIDC Configuration
export const OIDC_CONFIG = {
  issuer: process.env.OIDC_ISSUER || 'https://your-tenant.auth0.com',
  clientId: process.env.OIDC_CLIENT_ID || 'your_client_id',
  redirectUrl: process.env.OIDC_REDIRECT_URL || 'com.smartmirror.mobile://callback',
  scopes: ['openid', 'profile', 'email', 'offline_access'],
};

// App Configuration
export const APP_ENV = process.env.APP_ENV || 'development';

// Error codes
export const ERROR_CODES = {
  DEVICE_NOT_FOUND: 'DEVICE_NOT_FOUND',
  INVALID_TOKEN: 'INVALID_TOKEN',
  ALREADY_CLAIMED: 'ALREADY_CLAIMED',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  DEVICE_LIMIT_REACHED: 'DEVICE_LIMIT_REACHED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
};

// Device status colors
export const DEVICE_STATUS_COLORS = {
  online: '#4CAF50',
  offline: '#9E9E9E',
  maintenance: '#FFC107',
  error: '#F44336',
};

// Role labels
export const ROLE_LABELS = {
  owner: 'Owner',
  manager: 'Manager',
  staff: 'Staff',
};
