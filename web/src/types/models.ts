export type Role = 'owner' | 'manager' | 'staff'
export type BusinessRole = 'OWNER' | 'MANAGER' | 'EMPLOYEE' | 'ADMIN'
export type DeviceStatus = 'online' | 'offline' | 'maintenance' | 'error'

export interface BusinessMembership {
  id: string
  business: {
    id: string
    name: string
    type: string
  }
  role: BusinessRole
}

export interface User {
  id: string
  email: string
  name: string
  businesses: BusinessMembership[]
  createdAt: string
}

export interface Device {
  id: string
  deviceId: string
  name: string
  status: DeviceStatus
  firmwareVersion: string
  health: {
    cpuUsage: number
    memoryUsage: number
    lastSeen: string
  }
  location?: {
    id: string
    name: string
  }
}
