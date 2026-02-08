import { useAuth0 } from '@auth0/auth0-react'
import { Container, Typography, Paper, Box, Button } from '@mui/material'

export function Debug() {
  const { 
    isLoading, 
    isAuthenticated, 
    error, 
    user,
    loginWithRedirect
  } = useAuth0()

  return (
    <Container sx={{ py: 3 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Auth0 Debug Info
        </Typography>
        
        <Box sx={{ my: 2 }}>
          <Typography><strong>Domain:</strong> {import.meta.env.VITE_OIDC_ISSUER}</Typography>
          <Typography><strong>Client ID:</strong> {import.meta.env.VITE_OIDC_CLIENT_ID}</Typography>
          <Typography><strong>Audience:</strong> {import.meta.env.VITE_OIDC_AUDIENCE}</Typography>
          <Typography><strong>Callback URL:</strong> {window.location.origin}/callback</Typography>
        </Box>

        <Box sx={{ my: 2 }}>
          <Typography><strong>Is Loading:</strong> {isLoading ? 'YES' : 'NO'}</Typography>
          <Typography><strong>Is Authenticated:</strong> {isAuthenticated ? 'YES' : 'NO'}</Typography>
          <Typography><strong>Error:</strong> {error ? error.message : 'None'}</Typography>
          <Typography><strong>User:</strong> {user ? JSON.stringify(user, null, 2) : 'None'}</Typography>
        </Box>

        <Button variant="contained" onClick={() => loginWithRedirect()}>
          Try Login
        </Button>
      </Paper>
    </Container>
  )
}
