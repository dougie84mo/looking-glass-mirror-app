import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  Card,
  CardContent,
  Chip,
  Divider,
} from '@mui/material'
import {
  GroupAdd as GroupAddIcon,
  Business as BusinessIcon,
} from '@mui/icons-material'
import { useBusinessStore } from '../../stores/businessStore'

interface BusinessPreview {
  id: string
  name: string
  type: string
  logoUrl?: string
  inviterName: string
  role: string
}

export function JoinTeam() {
  const navigate = useNavigate()
  const { addBusiness } = useBusinessStore()
  const [inviteCode, setInviteCode] = useState('')
  const [businessPreview, setBusinessPreview] = useState<BusinessPreview | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [validating, setValidating] = useState(false)

  const handleValidateCode = async () => {
    if (!inviteCode.trim()) {
      setError('Please enter an invite code')
      return
    }

    setValidating(true)
    setError('')

    try {
      // TODO: GraphQL query to validate invite code
      // For now, simulate validation
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock business preview
      setBusinessPreview({
        id: 'biz-123',
        name: 'Glamour Salon & Spa',
        type: 'SALON',
        inviterName: 'Jane Smith',
        role: 'Stylist',
      })
    } catch (err: any) {
      setError('Invalid invite code. Please check and try again.')
      setBusinessPreview(null)
    } finally {
      setValidating(false)
    }
  }

  const handleJoinTeam = async () => {
    if (!businessPreview) return

    setLoading(true)
    setError('')

    try {
      // TODO: GraphQL mutation to join business
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Add to business store
      const newMembership = {
        id: `mem-${Date.now()}`,
        businessId: businessPreview.id,
        businessName: businessPreview.name,
        businessType: businessPreview.type as 'BARBER' | 'SALON' | 'SPA',
        logoUrl: businessPreview.logoUrl,
        role: 'EMPLOYEE' as const,
        joinedAt: new Date().toISOString(),
        isActive: true,
      }
      addBusiness(newMembership)

      // Navigate to dashboard
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.message || 'Failed to join team')
    } finally {
      setLoading(false)
    }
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
              Join a Team
            </Typography>
            <Typography variant="body1" color="text.secondary" align="center">
              Enter the invite code provided by your manager
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {!businessPreview ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <TextField
                label="Invite Code"
                fullWidth
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="ABC-123-XYZ"
                helperText="Ask your manager for the invite code"
                inputProps={{ style: { textTransform: 'uppercase', letterSpacing: 1 } }}
              />
              <Button
                variant="contained"
                size="large"
                onClick={handleValidateCode}
                disabled={validating || !inviteCode.trim()}
                fullWidth
              >
                {validating ? 'Validating...' : 'Validate Code'}
              </Button>
            </Box>
          ) : (
            <Box>
              <Card sx={{ mb: 3, bgcolor: 'background.default' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <BusinessIcon color="primary" />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" fontWeight="bold">
                        {businessPreview.name}
                      </Typography>
                      <Chip label={businessPreview.type} size="small" />
                    </Box>
                  </Box>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="body2" color="text.secondary">
                    <strong>Invited by:</strong> {businessPreview.inviterName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    <strong>Your role:</strong> {businessPreview.role}
                  </Typography>
                </CardContent>
              </Card>

              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setBusinessPreview(null)
                    setInviteCode('')
                  }}
                  fullWidth
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  onClick={handleJoinTeam}
                  disabled={loading}
                  fullWidth
                >
                  {loading ? 'Joining...' : 'Join Team'}
                </Button>
              </Box>
            </Box>
          )}

          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an invite code?{' '}
              <Button
                size="small"
                onClick={() => navigate('/dashboard')}
              >
                Go to Dashboard
              </Button>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  )
}
