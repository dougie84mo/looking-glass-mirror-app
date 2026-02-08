import { gql } from '@apollo/client'

export const COMPLETE_ONBOARDING = gql`
  mutation CompleteOnboarding($input: OnboardingInput!) {
    completeOnboarding(input: $input) {
      success
      tenant {
        id
        businessName
      }
      user {
        id
        onboardingCompleted
      }
      errors {
        code
        message
      }
    }
  }
`
