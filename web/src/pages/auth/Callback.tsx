import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import { useLazyQuery, gql } from '@apollo/client'
import { Box, CircularProgress, Typography, Alert, Paper } from '@mui/material'
import { useAuthStore } from '../../stores/authStore'
import { useBusinessStore } from '../../stores/businessStore'

const GET_VIEWER = gql`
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

export function Callback() {
  const navigate = useNavigate()
  const { isAuthenticated, isLoading, getAccessTokenSilently, error: auth0Error, user: auth0User } = useAuth0()
  const { setUser, setAuthenticated, setLoading } = useAuthStore()
  const { setBusinesses } = useBusinessStore()
  const [tokenStored, setTokenStored] = useState(false)
  const [debugLog, setDebugLog] = useState<string[]>([])
  const [currentStep, setCurrentStep] = useState('Processing Auth0 callback...')
  const [redirectComplete, setRedirectComplete] = useState(false)
  
  const addLog = (message: string) => {
    console.log(`[Callback] ${message}`)
    setDebugLog(prev => [...prev, `${new Date().toISOString().split('T')[1].split('.')[0]} - ${message}`])
  }
  
  // Wait for Auth0 redirect to complete
  useEffect(() => {
    addLog('⏳ Waiting for Auth0 redirect callback to complete...')
    
    const checkRedirect = setInterval(() => {
      if (sessionStorage.getItem('auth0_redirect_complete') === 'true') {
        addLog('✅ Auth0 redirect callback completed')
        sessionStorage.removeItem('auth0_redirect_complete')
        setRedirectComplete(true)
        clearInterval(checkRedirect)
      }
    }, 100)
    
    // Timeout after 10 seconds
    const timeout = setTimeout(() => {
      if (!redirectComplete) {
        addLog('⚠️ Timeout waiting for redirect, proceeding anyway')
        clearInterval(checkRedirect)
        setRedirectComplete(true)
      }
    }, 10000)
    
    return () => {
      clearInterval(checkRedirect)
      clearTimeout(timeout)
    }
  }, [])
  
  const [getViewer, { data, loading: queryLoading, error: queryError }] = useLazyQuery(GET_VIEWER, {
    onCompleted: (data) => {
      addLog(`✅ Viewer query completed: ${JSON.stringify(data)}`)
    },
    onError: (error) => {
      addLog(`❌ Viewer query error: ${error.message}`)
    },
    fetchPolicy: 'network-only'
  })
  
  useEffect(() => {
    addLog(`=== Effect triggered ===`)
    addLog(`isLoading: ${isLoading}`)
    addLog(`isAuthenticated: ${isAuthenticated}`)
    addLog(`tokenStored: ${tokenStored}`)
    addLog(`queryLoading: ${queryLoading}`)
    addLog(`auth0User: ${auth0User ? JSON.stringify(auth0User) : 'null'}`)
    addLog(`auth0Error: ${auth0Error ? JSON.stringify(auth0Error) : 'null'}`)
    addLog(`data: ${data ? 'present' : 'null'}`)
    addLog(`queryError: ${queryError ? queryError.message : 'null'}`)
  }, [isLoading, isAuthenticated, tokenStored, queryLoading, data, queryError, auth0User, auth0Error])
  
  useEffect(() => {
    if (!redirectComplete) return
    
    const handleCallback = async () => {
      addLog('--- handleCallback called ---')
      
      if (isLoading) {
        setCurrentStep('Waiting for Auth0...')
        addLog('⏳ Auth0 is still loading, waiting...')
        setLoading(true)
        return
      }
      
      if (auth0Error) {
        setCurrentStep('Auth0 Error')
        addLog(`❌ Auth0 error: ${JSON.stringify(auth0Error)}`)
        setTimeout(() => navigate('/login'), 3000)
        return
      }
      
      if (!isAuthenticated) {
        setCurrentStep('Not Authenticated')
        addLog('❌ Not authenticated, redirecting to login in 2 seconds...')
        setTimeout(() => navigate('/login'), 2000)
        return
      }
      
      addLog('✅ User is authenticated')
      
      try {
        // Get access token and store it
        if (!tokenStored) {
          setCurrentStep('Getting Access Token...')
          addLog('🔑 Getting access token from Auth0...')
          
          try {
            const token = await getAccessTokenSilently()
            addLog(`✅ Token received (length: ${token.length})`)
            addLog(`Token preview: ${token.substring(0, 50)}...`)
            
            localStorage.setItem('auth_token', token)
            addLog('✅ Token stored in localStorage')
            
            setTokenStored(true)
            setCurrentStep('Fetching User Data...')
            addLog('📡 Triggering viewer query...')
            
            // Now fetch the viewer data with the token in place
            getViewer()
            return
          } catch (tokenError: any) {
            addLog(`❌ Error getting token: ${JSON.stringify(tokenError)}`)
            setCurrentStep('Token Error')
            setTimeout(() => navigate('/login'), 3000)
            return
          }
        }
        
        // Wait for viewer query to complete
        if (queryLoading) {
          setCurrentStep('Loading User Data...')
          addLog('⏳ Waiting for viewer query to complete...')
          return
        }
        
        if (queryError) {
          setCurrentStep('GraphQL Error')
          addLog(`❌ GraphQL query error: ${queryError.message}`)
          addLog(`Error details: ${JSON.stringify(queryError)}`)
          setTimeout(() => navigate('/login'), 3000)
          return
        }
        
        if (data?.viewer) {
          setCurrentStep('Success! Redirecting...')
          addLog(`✅ Viewer data loaded: ${JSON.stringify(data.viewer)}`)
          setUser(data.viewer)
          setAuthenticated(true)
          setLoading(false)
          
          // Populate business store with user's businesses
          if (data.viewer.businesses && data.viewer.businesses.length > 0) {
            const businessMemberships = data.viewer.businesses.map((bm: any) => ({
              id: bm.id,
              businessId: bm.business.id,
              businessName: bm.business.name,
              businessType: bm.business.type,
              role: bm.role,
              joinedAt: new Date().toISOString(),
              isActive: true,
            }))
            setBusinesses(businessMemberships)
            addLog(`✅ Loaded ${businessMemberships.length} business(es)`)
          }
          
          // No forced onboarding - redirect to dashboard
          addLog('➡️ Redirecting to dashboard...')
          navigate('/dashboard')
        } else if (tokenStored && !queryLoading && !queryError) {
          addLog('⚠️ Token stored, query finished, but no data received')
          setCurrentStep('Waiting for data...')
        }
      } catch (err: any) {
        setCurrentStep('Unexpected Error')
        addLog(`❌ Unexpected error: ${err.message}`)
        addLog(`Error stack: ${err.stack}`)
        setTimeout(() => navigate('/login'), 3000)
      }
    }
    
    handleCallback()
  }, [redirectComplete, isAuthenticated, isLoading, tokenStored, data, queryLoading, queryError, auth0Error, getAccessTokenSilently, getViewer, navigate, setUser, setAuthenticated, setLoading])
  
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        p: 3,
      }}
    >
      <CircularProgress size={60} />
      <Typography variant="h6" color="text.secondary">
        {currentStep}
      </Typography>
      
      {(auth0Error || queryError) && (
        <Alert severity="error" sx={{ mt: 2, maxWidth: 600 }}>
          <Typography variant="body2" fontWeight="bold">Error:</Typography>
          <Typography variant="body2">
            {auth0Error ? JSON.stringify(auth0Error) : queryError?.message}
          </Typography>
        </Alert>
      )}
      
      <Paper 
        elevation={3} 
        sx={{ 
          mt: 3, 
          p: 2, 
          maxWidth: 800, 
          maxHeight: 400, 
          overflow: 'auto',
          bgcolor: '#1e1e1e',
          color: '#fff',
          fontFamily: 'monospace',
          fontSize: '12px'
        }}
      >
        <Typography variant="subtitle2" sx={{ mb: 1, color: '#4fc3f7' }}>
          🔍 Debug Log (check browser console for more details):
        </Typography>
        {debugLog.map((log, index) => (
          <Box key={index} sx={{ mb: 0.5 }}>
            {log}
          </Box>
        ))}
      </Paper>
    </Box>
  )
}
