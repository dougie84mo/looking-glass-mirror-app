import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  IconButton,
  Snackbar,
  Grid,
} from '@mui/material'
import {
  ContentCopy as CopyIcon,
  Email as EmailIcon,
  ArrowBack as BackIcon,
} from '@mui/icons-material'
import { useBusinessStore } from '../../stores/businessStore'

export function SendInvite() {
  const navigate = useNavigate()
  const { businesses, currentBusiness } = useBusinessStore()
  const [formData, setFormData] = useState({
    businessId: currentBusiness?.businessId || '',
    email: '',
    role: 'EMPLOYEE',
    message: '',
  })
  const [inviteCode, setInviteCode] = useState('')
  const [inviteLink, setInviteLink] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showCopySuccess, setShowCopySuccess] = useState(false)

  const handleSendInvite = async () => {
    if (!formData.businessId) {
      setError('Please select a business')
      return
    }

    if (!formData.email) {
      setError('Please enter an email address')
      return
    }

    setLoading(true)
    setError('')

    try {
      // TODO: Create invitation via GraphQL mutation
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock invitation data
      const mockCode = `INV-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
      const mockLink = `${window.location.origin}/join/${mockCode}`
      
      setInviteCode(mockCode)
      setInviteLink(mockLink)
    } catch (err: any) {
      setError(err.message || 'Failed to send invitation')
    } finally {
      setLoading(false)
    }
  }

  const handleCopyCode = () => {
    navigator.clipboard.writeText(inviteCode)
    setShowCopySuccess(true)
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteLink)
    setShowCopySuccess(true)
  }

  const selectedBusiness = businesses.find(b => b.businessId === formData.businessId)

  if (businesses.length === 0) {
    return (
      <Container sx={{ py: 3 }}>
        <Box sx={{ mb: 3 }}>
          <IconButton onClick={() => navigate('/teams')} sx={{ mb: 2 }}>
            <BackIcon />
          </IconButton>
        </Box>
        
        <Alert severity="warning">
          You need to create a business first to invite team members.
          <Button onClick={() => navigate('/business/create')} sx={{ ml: 2 }}>
            Create Business
          </Button>
        </Alert>
      </Container>
    )
  }

  if (inviteCode) {
    return (
      <Container sx={{ py: 3 }}>
        <Box sx={{ mb: 3 }}>
          <IconButton onClick={() => navigate('/teams')} sx={{ mb: 2 }}>
            <BackIcon />
          </IconButton>
        </Box>

        <Paper sx={{ p: 3 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <EmailIcon sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Invitation Sent!
            </Typography>
            <Typography variant="body2" color="text.secondary">
              An email invitation has been sent to {formData.email}
            </Typography>
          </Box>

          <Card sx={{ bgcolor: 'grey.50', mb: 3 }}>
            <CardContent>
              <Typography variant="subtitle2" gutterBottom color="text.secondary">
                Invite Code
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Typography variant="h6" sx={{ flex: 1, fontFamily: 'monospace' }}>
                  {inviteCode}
                </Typography>
                <IconButton onClick={handleCopyCode} size="small" color="primary">
                  <CopyIcon />
                </IconButton>
              </Box>

              <Typography variant="subtitle2" gutterBottom color="text.secondary">
                Invite Link
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  variant="body2"
                  sx={{
                    flex: 1,
                    fontFamily: 'monospace',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {inviteLink}
                </Typography>
                <IconButton onClick={handleCopyLink} size="small" color="primary">
                  <CopyIcon />
                </IconButton>
              </Box>
            </CardContent>
          </Card>

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  setInviteCode('')
                  setInviteLink('')
                  setFormData({ ...formData, email: '', message: '' })
                }}
              >
                Send Another
              </Button>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button
                fullWidth
                variant="contained"
                onClick={() => navigate('/teams')}
              >
                Done
              </Button>
            </Grid>
          </Grid>
        </Paper>

        <Snackbar
          open={showCopySuccess}
          autoHideDuration={2000}
          onClose={() => setShowCopySuccess(false)}
          message="Copied to clipboard!"
        />
      </Container>
    )
  }

  return (
    <Container sx={{ py: 3 }}>
      <Box sx={{ mb: 3 }}>
        <IconButton onClick={() => navigate('/teams')} sx={{ mb: 2 }}>
          <BackIcon />
        </IconButton>
        <Typography variant="h5" gutterBottom fontWeight="bold">
          Send Team Invitation
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Invite someone to join your team
        </Typography>
      </Box>

      <Paper sx={{ p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Business</InputLabel>
            <Select
              value={formData.businessId}
              label="Business"
              onChange={(e) => setFormData({ ...formData, businessId: e.target.value })}
            >
              {businesses.map((biz) => (
                <MenuItem key={biz.businessId} value={biz.businessId}>
                  {biz.businessName} ({biz.role})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="colleague@example.com"
          />

          <FormControl fullWidth>
            <InputLabel>Role</InputLabel>
            <Select
              value={formData.role}
              label="Role"
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <MenuItem value="OWNER">Owner</MenuItem>
              <MenuItem value="MANAGER">Manager</MenuItem>
              <MenuItem value="EMPLOYEE">Employee</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Personal Message (Optional)"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            placeholder="Add a personal note to the invitation..."
          />

          {selectedBusiness && (
            <Alert severity="info">
              {formData.email ? (
                <>
                  <strong>{formData.email}</strong> will be invited to join <strong>{selectedBusiness.businessName}</strong> as a <strong>{formData.role.toLowerCase()}</strong>.
                </>
              ) : (
                <>
                  Enter an email address to send an invitation to join <strong>{selectedBusiness.businessName}</strong>.
                </>
              )}
            </Alert>
          )}

          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button
              variant="outlined"
              onClick={() => navigate('/teams')}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              onClick={handleSendInvite}
              disabled={loading || !formData.businessId || !formData.email}
              startIcon={<EmailIcon />}
            >
              {loading ? 'Sending...' : 'Send Invitation'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  )
}
