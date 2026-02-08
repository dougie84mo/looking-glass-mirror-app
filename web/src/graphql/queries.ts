import { gql } from '@apollo/client'

export const GET_DASHBOARD_DATA = gql`
  query GetDashboardData {
    devices {
      id
      status
    }
    employees {
      id
    }
  }
`

export const GET_DEVICES = gql`
  query GetDevices($locationId: ID, $status: DeviceStatus) {
    devices(locationId: $locationId, status: $status) {
      id
      deviceId
      name
      status
      firmwareVersion
      health {
        cpuUsage
        memoryUsage
        storageUsage
        uptime
        lastSeen
      }
      location {
        id
        name
      }
    }
  }
`

export const GET_DEVICE = gql`
  query GetDevice($id: ID!) {
    device(id: $id) {
      id
      deviceId
      name
      status
      firmwareVersion
      health {
        cpuUsage
        memoryUsage
        storageUsage
        uptime
        lastSeen
      }
      capabilities {
        camera
        touchscreen
        nfc
      }
      location {
        id
        name
      }
    }
  }
`

export const GET_EMPLOYEES = gql`
  query GetEmployees {
    employees {
      id
      name
      email
    }
  }
`

export const GET_VIEWER = gql`
  query GetViewer {
    viewer {
      id
      email
      name
      businesses {
        id
        business {
          id
          name
          type
        }
        role
      }
      createdAt
    }
  }
`

export const GET_TENANT = gql`
  query GetTenant {
    tenant {
      id
      businessName
      businessType
      plan
      deviceLimit
    }
  }
`

export const GET_SUBSCRIPTION = gql`
  query GetSubscription {
    subscription {
      plan
      status
      deviceLimit
      currentPeriodEnd
    }
  }
`
