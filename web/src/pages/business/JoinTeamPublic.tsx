import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Alert,
  Card,
  CardContent,
  Chip,
  Divider,
  CircularProgress,
} from '@mui/material'
import {
  GroupAdd as GroupAddIcon,
  Business as BusinessIcon,
  Error as ErrorIcon,
} from '@mui/icons-material'
import { useAuthStore } from '../../stores/authStore'
import { useBusinessStore } from '../../stores/businessStore'

interface InvitationDetails {
  businessId: string
  businessName: string
  businessType: string
  logoUrl?: string
  inviterName: string
  role: string
  expiresAt: string
}

export function JoinTeamPublic() {
  const { inviteToken } = useParams<{ inviteToken: string }>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { addBusiness } = useBusinessStore()
  const [invitation, setInvitation] = useState<InvitationDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [accepting, setAccepting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadInvitation()
  }, [inviteToken])

  const loadInvitation = async () => {
    try {
      // TODO: GraphQL query to fetch invitation details
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Mock invitation data
      setInvitation({
        businessId: 'biz-123',
        businessName: 'Glamour Salon & Spa',
        businessType: 'SALON',
        inviterName: 'Jane Smith',
        role: 'Stylist',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      })
    } catch (err: any) {
      setError('This invitation link is invalid or has expired.')
    } finally {
      setLoading(false)
    }
  }

  const handleAccept = async () => {
    if (!isAuthenticated) {
      // Redirect to login, then back here
      navigate('/login?returnTo=' + encodeURIComponent(window.location.pathname))
      return
    }

    if (!invitation) return

    setAccepting(true)
    setError('')

    try {
      // TODO: GraphQL mutation to accept invitation
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Add to business store
      const newMembership = {
        id: `mem-${Date.now()}`,
        businessId: invitation.businessId,
        businessName: invitation.businessName,
        businessType: invitation.businessType as 'BARBER' | 'SALON' | 'SPA',
        logoUrl: invitation.logoUrl,
        role: 'EMPLOYEE' as const,
        joinedAt: new Date().toISOString(),
        isActive: true,
      }
      addBusiness(newMembership)

      // Navigate to dashboard
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Failed to accept invitation')
    } finally {
      setAccepting(false)
    }
  }

  const handleDecline = () => {
    navigate('/dashboard')
  }

  if (loading) {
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
        <Paper elevation={8} sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress />
          <Typography variant="body1" sx={{ mt: 2 }}>
            Loading invitation...
          </Typography>
        </Paper>
      </Box>
    )
  }

  if (error || !invitation) {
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
            <ErrorIcon sx={{ fontSize: 64, color: 'error.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Invalid Invitation
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              {error || 'This invitation link is no longer valid.'}
            </Typography>
            <Button variant="contained" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
          </Paper>
        </Container>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: 4,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="sm">
        <Paper elevation={8} sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
            <GroupAddIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
            <Typography variant="h4" align="center" gutterBottom fontWeight="bold">
              You've Been Invited!
            </Typography>
            <Typography variant="body1" color="text.secondary" align="center">
              {invitation.inviterName} has invited you to join their team
            </Typography>
          </Box>

          <Card sx={{ mb: 3, bgcolor: 'background.default' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <BusinessIcon color="primary" />
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" fontWeight="bold">
                    {invitation.businessName}
                  </Typography>
                  <Chip label={invitation.businessType} size="small" />
                </Box>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Typography variant="body2" color="text.secondary">
                <strong>Invited by:</strong> {invitation.inviterName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Your role:</strong> {invitation.role}
              </Typography>
            </CardContent>
          </Card>

          {!isAuthenticated && (
            <Alert severity="info" sx={{ mb: 3 }}>
              You need to sign in to accept this invitation
            </Alert>
          )}

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={handleDecline}
              fullWidth
            >
              Decline
            </Button>
            <Button
              variant="contained"
              onClick={handleAccept}
              disabled={accepting}
              fullWidth
            >
              {accepting ? 'Accepting...' : isAuthenticated ? 'Accept Invitation' : 'Sign In to Accept'}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  )
}
