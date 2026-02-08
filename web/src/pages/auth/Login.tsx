import { useAuth0 } from '@auth0/auth0-react'
import { Box, Button, Typography, Container, Paper, CircularProgress, Divider } from '@mui/material'
import { Google as GoogleIcon, Login as LoginIcon } from '@mui/icons-material'

export function Login() {
  const { loginWithRedirect, isLoading } = useAuth0()
  
  const handleLogin = async () => {
    await loginWithRedirect()
  }
  
  const handleGoogleLogin = async () => {
    await loginWithRedirect({
      authorizationParams: {
        connection: 'google-oauth2'
      }
    })
  }
  
  if (isLoading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }
  
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Container maxWidth="sm">
        <Paper elevation={8} sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Smart Mirror Fleet
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Manage your smart mirror devices with ease
          </Typography>
          
          <Button
            variant="contained"
            size="large"
            fullWidth
            onClick={handleLogin}
            startIcon={<LoginIcon />}
            sx={{ py: 1.5, mb: 2 }}
          >
            Sign In with Auth0
          </Button>
          
          <Divider sx={{ my: 2 }}>OR</Divider>
          
          <Button
            variant="outlined"
            size="large"
            fullWidth
            onClick={handleGoogleLogin}
            startIcon={<GoogleIcon />}
            sx={{ py: 1.5 }}
          >
            Continue with Google
          </Button>
          
          <Typography variant="caption" display="block" sx={{ mt: 3 }} color="text.secondary">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </Typography>
        </Paper>
      </Container>
    </Box>
  )
}
