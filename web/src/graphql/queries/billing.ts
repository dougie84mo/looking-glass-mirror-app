import { gql } from '@apollo/client'

export const GET_SUBSCRIPTION = gql`
  query GetSubscription {
    viewer {
      tenantId
      tenant {
        id
        plan
        deviceLimit
      }
    }
    subscription {
      id
      plan
      status
      deviceLimit
      currentPeriodEnd
      cancelAtPeriodEnd
    }
  }
`

export const GET_INVOICES = gql`
  query GetInvoices {
    invoices {
      id
      date
      amount
      status
      pdfUrl
    }
  }
`
