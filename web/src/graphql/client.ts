import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { onError } from '@apollo/client/link/error'
import { API_URL } from '../utils/constants'

const httpLink = createHttpLink({
  uri: API_URL,
})

const authLink = setContext(async (_, { headers }) => {
  const token = localStorage.getItem('auth_token')
  
  console.log('🔐 Apollo authLink:', {
    hasToken: !!token,
    tokenLength: token?.length || 0,
    tokenPreview: token ? token.substring(0, 30) + '...' : 'none'
  })
  
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    },
  }
})

const errorLink = onError(({ graphQLErrors, networkError, operation, response }) => {
  if (graphQLErrors) {
    console.error('❌ GraphQL Errors:', graphQLErrors)
    graphQLErrors.forEach(({ message, locations, path, extensions }) =>
      console.error(
        `[GraphQL error]: Message: ${message}, Location: ${JSON.stringify(locations)}, Path: ${path}, Extensions: ${JSON.stringify(extensions)}`
      )
    )
  }
  if (networkError) {
    console.error('❌ Network Error:', {
      message: networkError.message,
      stack: networkError.stack,
      operation: operation.operationName
    })
  }
  
  console.log('📡 Operation that failed:', {
    operationName: operation.operationName,
    variables: operation.variables,
    response: response
  })
})

export const apolloClient = new ApolloClient({
  link: from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
    },
  },
})
