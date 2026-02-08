import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Container,
  Paper,
  Stepper,
  Step,
  StepLabel,
  Button,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Grid,
  Alert,
  Chip,
  Stack,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { CheckCircle as CheckIcon } from '@mui/icons-material'
import { useBusinessStore } from '../../stores/businessStore'

const steps = ['Business Profile', 'First Location', 'Owner Profile', 'Invite Team (Optional)', 'Complete']

const businessTypes = [
  { value: 'BARBER', label: 'Barber Shop' },
  { value: 'SALON', label: 'Hair Salon' },
  { value: 'SPA', label: 'Spa' },
]

const timezones = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Phoenix',
  'America/Anchorage',
  'Pacific/Honolulu',
]

export function CreateBusiness() {
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const { addBusiness } = useBusinessStore()
  const [activeStep, setActiveStep] = useState(0)
  const [formData, setFormData] = useState({
    businessName: '',
    businessType: 'SALON',
    logoUrl: '',
    description: '',
    locationName: '',
    locationStreet: '',
    locationCity: '',
    locationState: '',
    locationZip: '',
    locationPhone: '',
    timezone: 'America/New_York',
    ownerName: '',
    ownerTitle: 'Owner',
    ownerPhone: '',
    ownerBio: '',
    inviteEmails: [''],
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleNext = async () => {
    // Validate current step
    if (activeStep === 0) {
      if (!formData.businessName || !formData.businessType) {
        setError('Please fill in all required fields')
        return
      }
    } else if (activeStep === 1) {
      if (!formData.locationName || !formData.locationStreet || !formData.locationCity || 
          !formData.locationState || !formData.locationZip || !formData.locationPhone) {
        setError('Please fill in all location fields')
        return
      }
    } else if (activeStep === 2) {
      if (!formData.ownerName) {
        setError('Please enter your name')
        return
      }
    } else if (activeStep === 3) {
      // Step 3 is optional (invite team), can skip
      if (activeStep === steps.length - 2) {
        // Create the business
        setLoading(true)
        try {
          // TODO: GraphQL mutation to create business
          // For now, simulate success
          await new Promise(resolve => setTimeout(resolve, 1000))
          
          // Add to business store
          const newBusiness = {
            id: `biz-${Date.now()}`,
            businessId: `biz-${Date.now()}`,
            businessName: formData.businessName,
            businessType: formData.businessType as 'BARBER' | 'SALON' | 'SPA',
            logoUrl: formData.logoUrl,
            role: 'OWNER' as const,
            joinedAt: new Date().toISOString(),
            isActive: true,
          }
          addBusiness(newBusiness)
          
          setActiveStep(activeStep + 1)
        } catch (err: any) {
          setError(err.message || 'Failed to create business')
        } finally {
          setLoading(false)
        }
        return
      }
    } else if (activeStep === 4) {
      // Navigate to dashboard
      navigate('/dashboard')
      return
    }

    setError('')
    setActiveStep(activeStep + 1)
  }

  const handleBack = () => {
    setError('')
    setActiveStep(activeStep - 1)
  }

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value })
  }

  const addInviteEmail = () => {
    setFormData({ ...formData, inviteEmails: [...formData.inviteEmails, ''] })
  }

  const updateInviteEmail = (index: number, value: string) => {
    const newEmails = [...formData.inviteEmails]
    newEmails[index] = value
    setFormData({ ...formData, inviteEmails: newEmails })
  }

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h6" gutterBottom>
              Tell us about your business
            </Typography>
            <TextField
              label="Business Name"
              required
              fullWidth
              value={formData.businessName}
              onChange={(e) => handleChange('businessName', e.target.value)}
              placeholder="e.g., Glamour Salon & Spa"
            />
            <FormControl fullWidth required>
              <InputLabel>Business Type</InputLabel>
              <Select
                value={formData.businessType}
                label="Business Type"
                onChange={(e) => handleChange('businessType', e.target.value)}
              >
                {businessTypes.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Logo URL (Optional)"
              fullWidth
              value={formData.logoUrl}
              onChange={(e) => handleChange('logoUrl', e.target.value)}
              helperText="URL to your business logo"
            />
            <TextField
              label="Description (Optional)"
              fullWidth
              multiline
              rows={3}
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Brief description of your business"
            />
          </Box>
        )
      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h6" gutterBottom>
              Add your first location
            </Typography>
            <TextField
              label="Location Name"
              required
              fullWidth
              value={formData.locationName}
              onChange={(e) => handleChange('locationName', e.target.value)}
              placeholder="Main Street Shop"
            />
            <TextField
              label="Street Address"
              required
              fullWidth
              value={formData.locationStreet}
              onChange={(e) => handleChange('locationStreet', e.target.value)}
            />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  label="City"
                  required
                  fullWidth
                  value={formData.locationCity}
                  onChange={(e) => handleChange('locationCity', e.target.value)}
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label="State"
                  required
                  fullWidth
                  value={formData.locationState}
                  onChange={(e) => handleChange('locationState', e.target.value)}
                  placeholder="CA"
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label="ZIP"
                  required
                  fullWidth
                  value={formData.locationZip}
                  onChange={(e) => handleChange('locationZip', e.target.value)}
                />
              </Grid>
            </Grid>
            <TextField
              label="Phone Number"
              required
              fullWidth
              value={formData.locationPhone}
              onChange={(e) => handleChange('locationPhone', e.target.value)}
              placeholder="(555) 123-4567"
            />
            <FormControl fullWidth>
              <InputLabel>Timezone</InputLabel>
              <Select
                value={formData.timezone}
                label="Timezone"
                onChange={(e) => handleChange('timezone', e.target.value)}
              >
                {timezones.map((tz) => (
                  <MenuItem key={tz} value={tz}>
                    {tz.replace('_', ' ')}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        )
      case 2:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h6" gutterBottom>
              Set up your owner profile
            </Typography>
            <TextField
              label="Your Name"
              required
              fullWidth
              value={formData.ownerName}
              onChange={(e) => handleChange('ownerName', e.target.value)}
              placeholder="John Doe"
            />
            <TextField
              label="Title/Role"
              fullWidth
              value={formData.ownerTitle}
              onChange={(e) => handleChange('ownerTitle', e.target.value)}
              placeholder="Owner, Manager, etc."
            />
            <TextField
              label="Phone (Optional)"
              fullWidth
              value={formData.ownerPhone}
              onChange={(e) => handleChange('ownerPhone', e.target.value)}
              placeholder="(555) 123-4567"
            />
            <TextField
              label="Bio (Optional)"
              fullWidth
              multiline
              rows={3}
              value={formData.ownerBio}
              onChange={(e) => handleChange('ownerBio', e.target.value)}
              placeholder="Tell your team about yourself"
            />
          </Box>
        )
      case 3:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Invite team members (Optional)
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                You can skip this step and invite team members later from settings
              </Typography>
            </Box>
            {formData.inviteEmails.map((email, index) => (
              <TextField
                key={index}
                label={`Email ${index + 1}`}
                fullWidth
                value={email}
                onChange={(e) => updateInviteEmail(index, e.target.value)}
                placeholder="teammate@example.com"
                type="email"
              />
            ))}
            <Button onClick={addInviteEmail} variant="outlined">
              Add Another Email
            </Button>
          </Box>
        )
      case 4:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, py: 4 }}>
            <CheckIcon color="success" sx={{ fontSize: 80 }} />
            <Typography variant="h4" gutterBottom align="center">
              Business Created Successfully!
            </Typography>
            <Typography variant="body1" color="text.secondary" align="center" sx={{ maxWidth: 600 }}>
              Your business <strong>{formData.businessName}</strong> has been set up. 
              You can now manage your team, book appointments, and more.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              <Chip label="Add Subscription Later" />
              <Chip label="Or" variant="outlined" />
              <Button
                variant="contained"
                onClick={() => navigate('/subscription/create')}
                size="small"
              >
                Add Subscription Now
              </Button>
            </Box>
          </Box>
        )
      default:
        return null
    }
  }

  return (
    <Container sx={{ py: 3, pb: 10 }}>
      <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mb: 1 }}>
        Create Your Business
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Set up your first business/team to get started
      </Typography>

      <Paper sx={{ p: { xs: 2, sm: 3 } }}>
        <Stepper 
          activeStep={activeStep} 
          sx={{ mb: 4 }}
          orientation={isMobile ? 'vertical' : 'horizontal'}
        >
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box sx={{ minHeight: 300 }}>
          {renderStepContent(activeStep)}
        </Box>

        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          spacing={2} 
          sx={{ mt: 4 }}
          justifyContent="space-between"
        >
          <Button
            fullWidth={isMobile}
            onClick={handleBack}
            disabled={activeStep === 0 || activeStep === 4}
            sx={{ order: { xs: 2, sm: 1 } }}
          >
            Back
          </Button>
          <Button
            fullWidth={isMobile}
            variant="contained"
            onClick={handleNext}
            disabled={loading}
            sx={{ order: { xs: 1, sm: 2 } }}
          >
            {loading ? 'Creating...' : activeStep === 4 ? 'Go to Dashboard' : activeStep === 3 ? 'Create Business' : 'Continue'}
          </Button>
        </Stack>
      </Paper>
    </Container>
  )
}
