import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, gql } from '@apollo/client'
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
  Card,
  CardContent,
  CardActions,
  Grid,
  Alert,
} from '@mui/material'
import { CheckCircle as CheckIcon } from '@mui/icons-material'

const COMPLETE_ONBOARDING = gql`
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

const steps = ['Business Profile', 'First Location', 'Select Plan', 'Complete']

const businessTypes = [
  { value: 'BARBER', label: 'Barber Shop' },
  { value: 'SALON', label: 'Hair Salon' },
  { value: 'SPA', label: 'Spa' },
]

const plans = [
  {
    id: 'STARTER',
    name: 'Starter',
    price: 29,
    devices: 1,
    description: 'Perfect for single-location businesses',
  },
  {
    id: 'PRO',
    name: 'Pro',
    price: 99,
    devices: 5,
    description: 'For growing businesses',
    popular: true,
  },
  {
    id: 'ENTERPRISE',
    name: 'Enterprise',
    price: 299,
    devices: 25,
    description: 'For multi-location chains',
  },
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

export function OnboardingWizard() {
  const navigate = useNavigate()
  const [activeStep, setActiveStep] = useState(0)
  const [formData, setFormData] = useState({
    businessName: '',
    businessType: 'BARBER',
    logoUrl: '',
    locationName: '',
    locationStreet: '',
    locationCity: '',
    locationState: '',
    locationZip: '',
    locationPhone: '',
    timezone: 'America/New_York',
    plan: 'PRO',
  })
  const [error, setError] = useState('')

  const [completeOnboarding, { loading }] = useMutation(COMPLETE_ONBOARDING)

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
      if (!formData.plan) {
        setError('Please select a plan')
        return
      }
      
      // Submit onboarding
      try {
        const result = await completeOnboarding({
          variables: { input: formData }
        })

        if (result.data?.completeOnboarding?.success) {
          setActiveStep(3) // Move to completion step
        } else {
          const errorMsg = result.data?.completeOnboarding?.errors?.[0]?.message || 'Onboarding failed'
          setError(errorMsg)
        }
        return
      } catch (err: any) {
        setError(err.message || 'Failed to complete onboarding')
        return
      }
    } else if (activeStep === 3) {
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
              Choose your plan
            </Typography>
            <Grid container spacing={2}>
              {plans.map((plan) => (
                <Grid item xs={12} md={4} key={plan.id}>
                  <Card
                    sx={{
                      height: '100%',
                      border: formData.plan === plan.id ? 2 : 0,
                      borderColor: 'primary.main',
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                    onClick={() => handleChange('plan', plan.id)}
                  >
                    {plan.popular && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          bgcolor: 'primary.main',
                          color: 'white',
                          px: 1,
                          py: 0.5,
                          borderRadius: 1,
                          fontSize: '0.75rem',
                        }}
                      >
                        Most Popular
                      </Box>
                    )}
                    <CardContent>
                      <Typography variant="h5" gutterBottom>
                        {plan.name}
                      </Typography>
                      <Typography variant="h3" color="primary" gutterBottom>
                        ${plan.price}
                        <Typography component="span" variant="body2" color="text.secondary">
                          /month
                        </Typography>
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {plan.description}
                      </Typography>
                      <Typography variant="body1" fontWeight="bold">
                        Up to {plan.devices} {plan.devices === 1 ? 'device' : 'devices'}
                      </Typography>
                    </CardContent>
                    <CardActions>
                      <Button
                        fullWidth
                        variant={formData.plan === plan.id ? 'contained' : 'outlined'}
                      >
                        {formData.plan === plan.id ? 'Selected' : 'Select'}
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
            <Alert severity="info">
              Payment will be set up after onboarding. You can start with a free trial.
            </Alert>
          </Box>
        )
      case 3:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, py: 4 }}>
            <CheckIcon color="success" sx={{ fontSize: 80 }} />
            <Typography variant="h4" gutterBottom align="center">
              Welcome to Smart Mirror!
            </Typography>
            <Typography variant="body1" color="text.secondary" align="center" sx={{ maxWidth: 600 }}>
              Your account is all set up. You can now pair your first smart mirror device and start managing your fleet.
            </Typography>
          </Box>
        )
      default:
        return null
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        py: 4,
      }}
    >
      <Container maxWidth="md">
        <Paper elevation={8} sx={{ p: 4 }}>
          <Typography variant="h4" align="center" gutterBottom fontWeight="bold">
            Set Up Your Account
          </Typography>
          
          <Stepper activeStep={activeStep} sx={{ my: 4 }}>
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

          <Box sx={{ minHeight: 400 }}>
            {renderStepContent(activeStep)}
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              onClick={handleBack}
              disabled={activeStep === 0 || activeStep === 3}
            >
              Back
            </Button>
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={loading}
            >
              {loading ? 'Processing...' : activeStep === 3 ? 'Go to Dashboard' : activeStep === 2 ? 'Complete Setup' : 'Continue'}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  )
}
