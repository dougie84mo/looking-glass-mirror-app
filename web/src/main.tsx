import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Auth0Provider } from '@auth0/auth0-react'
import { ApolloProvider } from '@apollo/client'
import { ThemeProvider, CssBaseline } from '@mui/material'
import App from './App'
import { apolloClient } from './graphql/client'
import { theme } from './utils/theme'
import './index.css'

const domain = import.meta.env.VITE_OIDC_ISSUER || 'dev-placeholder.auth0.com'
const clientId = import.meta.env.VITE_OIDC_CLIENT_ID || 'placeholder_client_id'
const audience = import.meta.env.VITE_OIDC_AUDIENCE || 'https://api.smartmirror.com'

console.log('🔧 Auth0 Configuration:', {
  domain,
  clientId: clientId.substring(0, 10) + '...',
  audience,
  redirectUri: window.location.origin + '/callback',
  currentUrl: window.location.href
})

const onRedirectCallback = (appState: any) => {
  console.log('🔄 Auth0 redirect callback triggered', appState)
  // Store that redirect was processed
  sessionStorage.setItem('auth0_redirect_complete', 'true')
  // Don't manipulate history - let the Callback component handle navigation
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: window.location.origin + '/callback',
        audience: audience,
        scope: 'openid profile email'
      }}
      cacheLocation="localstorage"
      onRedirectCallback={onRedirectCallback}
    >
      <ApolloProvider client={apolloClient}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <App />
        </ThemeProvider>
      </ApolloProvider>
    </Auth0Provider>
  </BrowserRouter>,
)
