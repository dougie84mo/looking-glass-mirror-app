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
  Card,
  CardContent,
  CardActions,
  Alert,
  FormControlLabel,
  Checkbox,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stack,
  useMediaQuery,
  useTheme,
  Divider,
} from '@mui/material'
import { CheckCircle as CheckIcon } from '@mui/icons-material'

const steps = ['Choose Plan', 'Device Bundle', 'Payment Method', 'Review & Confirm', 'Complete']

const plans = [
  {
    id: 'STARTER',
    name: 'Starter',
    price: 29,
    maxTeams: 1,
    teamMembers: 3,
    devices: 1,
    features: ['1 Business/Team', 'Up to 3 team members per business', '1 device connection', 'Basic analytics', 'Email support'],
  },
  {
    id: 'PRO',
    name: 'Pro',
    price: 99,
    maxTeams: 3,
    teamMembers: 10,
    devices: 5,
    features: ['Up to 3 Businesses/Teams', 'Up to 10 team members per business', '5 device connections', 'Advanced analytics', 'Priority support', 'Custom branding'],
    popular: true,
  },
  {
    id: 'ENTERPRISE',
    name: 'Enterprise',
    price: 299,
    maxTeams: 10,
    teamMembers: 50,
    devices: 25,
    features: ['Up to 10 Businesses/Teams', 'Up to 50 team members per business', '25 device connections', 'Full analytics suite', '24/7 support', 'API access', 'Dedicated account manager'],
  },
]

export function CreateSubscription() {
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const [activeStep, setActiveStep] = useState(0)
  const [formData, setFormData] = useState({
    plan: 'PRO',
    billingPeriod: 'monthly',
    includeDevice: false,
    deviceType: 'STANDARD',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    billingZip: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const selectedPlan = plans.find(p => p.id === formData.plan)
  const annualDiscount = formData.billingPeriod === 'annual' ? 0.20 : 0
  const monthlyPrice = selectedPlan?.price || 0
  const annualPrice = monthlyPrice * 12 * (1 - annualDiscount)
  const devicePrice = formData.includeDevice ? (formData.deviceType === 'PRO' ? 449 : 269) : 0

  const handleNext = async () => {
    if (activeStep === 0) {
      if (!formData.plan) {
        setError('Please select a plan')
        return
      }
    } else if (activeStep === 3) {
      setLoading(true)
      try {
        // TODO: Create subscription via GraphQL
        await new Promise(resolve => setTimeout(resolve, 2000))
        setActiveStep(activeStep + 1)
      } catch (err: any) {
        setError(err.message || 'Failed to create subscription')
      } finally {
        setLoading(false)
      }
      return
    } else if (activeStep === 4) {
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
          <Box>
            <Typography variant="h6" gutterBottom>
              Choose your plan
            </Typography>
            <Alert severity="info" sx={{ mb: 3 }}>
              Your subscription is account-level and determines how many businesses/teams you can create and manage, along with device connections.
            </Alert>
            <Stack spacing={2}>
              {plans.map((plan) => (
                <Card
                  key={plan.id}
                  sx={{
                    border: formData.plan === plan.id ? 2 : 1,
                    borderColor: formData.plan === plan.id ? 'primary.main' : 'divider',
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
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Typography variant="h5" gutterBottom>
                          {plan.name}
                        </Typography>
                        <Typography variant="h3" color="primary">
                          ${plan.price}
                          <Typography component="span" variant="body2" color="text.secondary">
                            /month
                          </Typography>
                        </Typography>
                      </Box>
                    </Box>
                    <Divider sx={{ my: 2 }} />
                    <Stack spacing={1}>
                      {plan.features.map((feature) => (
                        <Typography key={feature} variant="body2">
                          ✓ {feature}
                        </Typography>
                      ))}
                    </Stack>
                  </CardContent>
                  <CardActions>
                    <Button
                      fullWidth
                      variant={formData.plan === plan.id ? 'contained' : 'outlined'}
                    >
                      {formData.plan === plan.id ? 'Selected' : 'Select Plan'}
                    </Button>
                  </CardActions>
                </Card>
              ))}
            </Stack>
            <Box sx={{ mt: 3 }}>
              <FormControl fullWidth>
                <InputLabel>Billing Period</InputLabel>
                <Select
                  value={formData.billingPeriod}
                  label="Billing Period"
                  onChange={(e) => handleChange('billingPeriod', e.target.value)}
                >
                  <MenuItem value="monthly">Monthly</MenuItem>
                  <MenuItem value="annual">Annual (Save 20%)</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        )
      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h6" gutterBottom>
              Add a device to your plan (Optional)
            </Typography>
            <Alert severity="info">
              You can purchase devices now with a discounted bundle, or buy them separately later. The app is fully functional without devices!
            </Alert>
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.includeDevice}
                  onChange={(e) => handleChange('includeDevice', e.target.checked)}
                />
              }
              label="Add device with discounted pricing"
            />
            {formData.includeDevice && (
              <Box>
                <FormControl fullWidth>
                  <InputLabel>Device Type</InputLabel>
                  <Select
                    value={formData.deviceType}
                    label="Device Type"
                    onChange={(e) => handleChange('deviceType', e.target.value)}
                  >
                    <MenuItem value="STANDARD">Smart Mirror Standard - $269 (Save $30)</MenuItem>
                    <MenuItem value="PRO">Smart Mirror Pro - $449 (Save $50)</MenuItem>
                  </Select>
                </FormControl>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Bundle savings applied automatically at checkout
                </Typography>
              </Box>
            )}
          </Box>
        )
      case 2:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h6" gutterBottom>
              Payment Information
            </Typography>
            <TextField
              fullWidth
              label="Card Number"
              value={formData.cardNumber}
              onChange={(e) => handleChange('cardNumber', e.target.value)}
              placeholder="1234 5678 9012 3456"
            />
            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
              <TextField
                fullWidth
                label="Expiry Date"
                value={formData.cardExpiry}
                onChange={(e) => handleChange('cardExpiry', e.target.value)}
                placeholder="MM/YY"
              />
              <TextField
                fullWidth
                label="CVV"
                value={formData.cardCvv}
                onChange={(e) => handleChange('cardCvv', e.target.value)}
                placeholder="123"
              />
            </Box>
            <TextField
              fullWidth
              label="Billing ZIP Code"
              value={formData.billingZip}
              onChange={(e) => handleChange('billingZip', e.target.value)}
              placeholder="12345"
            />
          </Box>
        )
      case 3:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h6" gutterBottom>
              Review & Confirm
            </Typography>
            <Card>
              <CardContent>
                <Typography variant="subtitle2" color="text.secondary">
                  Plan
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedPlan?.name} - ${monthlyPrice}/month
                </Typography>
                {formData.billingPeriod === 'annual' && (
                  <Typography variant="body2" color="success.main">
                    Annual billing: ${annualPrice.toFixed(2)}/year (20% savings)
                  </Typography>
                )}
                
                <Divider sx={{ my: 2 }} />
                
                <Typography variant="subtitle2" color="text.secondary">
                  Account Limits
                </Typography>
                <Typography variant="body2">
                  • Up to {selectedPlan?.maxTeams} Business{selectedPlan?.maxTeams !== 1 ? 'es' : ''}/Team{selectedPlan?.maxTeams !== 1 ? 's' : ''}
                </Typography>
                <Typography variant="body2">
                  • {selectedPlan?.teamMembers} members per business
                </Typography>
                <Typography variant="body2">
                  • {selectedPlan?.devices} device connection{selectedPlan?.devices !== 1 ? 's' : ''}
                </Typography>
                
                {formData.includeDevice && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="subtitle2" color="text.secondary">
                      Device Bundle
                    </Typography>
                    <Typography variant="body1">
                      {formData.deviceType === 'PRO' ? 'Smart Mirror Pro' : 'Smart Mirror Standard'} - ${devicePrice}
                    </Typography>
                  </>
                )}
                
                <Divider sx={{ my: 2 }} />
                
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h6">
                    Total {formData.billingPeriod === 'annual' ? 'Today' : 'per month'}
                  </Typography>
                  <Typography variant="h6" color="primary">
                    ${(formData.billingPeriod === 'annual' ? annualPrice : monthlyPrice) + devicePrice}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Box>
        )
      case 4:
        return (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CheckIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Subscription Activated!
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              Your {selectedPlan?.name} plan is now active.
            </Typography>
            <Alert severity="success" sx={{ mt: 3 }}>
              You can now create up to {selectedPlan?.maxTeams} business{selectedPlan?.maxTeams !== 1 ? 'es' : ''}/team{selectedPlan?.maxTeams !== 1 ? 's' : ''} and start managing your operations!
            </Alert>
          </Box>
        )
      default:
        return null
    }
  }

  return (
    <Container sx={{ py: 3, pb: 10 }}>
      <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mb: 1 }}>
        Create Subscription
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Choose the plan that fits your needs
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
            disabled={activeStep === 0 || activeStep === 4}
            onClick={handleBack}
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
            {loading ? 'Processing...' : activeStep === steps.length - 1 ? 'Go to Dashboard' : activeStep === steps.length - 2 ? 'Confirm & Pay' : 'Continue'}
          </Button>
        </Stack>
      </Paper>
    </Container>
  )
}
