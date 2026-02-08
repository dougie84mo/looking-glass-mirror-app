export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/graphql'
export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:4000/graphql'

export const DEVICE_STATUS_COLORS = {
  online: '#4CAF50',
  offline: '#9E9E9E',
  maintenance: '#FFC107',
  error: '#F44336',
}

export const ROLE_LABELS = {
  owner: 'Owner',
  manager: 'Manager',
  staff: 'Staff',
}
