import { gql } from '@apollo/client'

export const CREATE_SUBSCRIPTION = gql`
  mutation CreateSubscription($plan: SubscriptionPlan!, $paymentMethodId: String!) {
    createSubscription(plan: $plan, paymentMethodId: $paymentMethodId) {
      success
      subscription {
        id
        plan
        status
        currentPeriodEnd
        cancelAtPeriodEnd
      }
      errors {
        code
        message
      }
    }
  }
`

export const UPDATE_SUBSCRIPTION = gql`
  mutation UpdateSubscription($plan: SubscriptionPlan!) {
    updateSubscription(plan: $plan) {
      success
      subscription {
        id
        plan
        status
        currentPeriodEnd
        cancelAtPeriodEnd
      }
      errors {
        code
        message
      }
    }
  }
`

export const CANCEL_SUBSCRIPTION = gql`
  mutation CancelSubscription {
    cancelSubscription {
      success
      subscription {
        id
        status
        currentPeriodEnd
        cancelAtPeriodEnd
      }
      errors {
        code
        message
      }
    }
  }
`
