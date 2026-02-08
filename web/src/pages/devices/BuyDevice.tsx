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
  Grid,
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
} from '@mui/material'
import { CheckCircle as CheckIcon, Devices as DevicesIcon } from '@mui/icons-material'
import { useBusinessStore } from '../../stores/businessStore'

const steps = ['Select Device', 'Subscription Bundle', 'Shipping Info', 'Payment', 'Complete']

const devices = [
  {
    id: 'STANDARD',
    name: 'Smart Mirror Standard',
    price: 299,
    features: ['HD Display', 'Basic Apps', 'WiFi Enabled', '1 Year Warranty'],
  },
  {
    id: 'PRO',
    name: 'Smart Mirror Pro',
    price: 499,
    features: ['4K Display', 'Premium Apps', 'WiFi + Bluetooth', '2 Year Warranty', 'Voice Control'],
    popular: true,
  },
]

const subscriptionBundles = [
  { id: 'NONE', name: 'No Subscription', discount: 0, months: 0 },
  { id: 'STARTER_3M', name: 'Starter Plan - 3 Months Free', discount: 87, months: 3 },
  { id: 'PRO_3M', name: 'Pro Plan - 3 Months Free', discount: 297, months: 3 },
]

export function BuyDevice() {
  const navigate = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const { businesses, currentBusiness } = useBusinessStore()
  const [activeStep, setActiveStep] = useState(0)
  const [formData, setFormData] = useState({
    deviceId: 'PRO',
    quantity: 1,
    includeSubscription: false,
    subscriptionBundle: 'NONE',
    assignToBusiness: currentBusiness?.businessId || '',
    shippingStreet: '',
    shippingCity: '',
    shippingState: '',
    shippingZip: '',
    shippingPhone: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    billingZip: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const selectedDevice = devices.find(d => d.id === formData.deviceId)
  const selectedBundle = subscriptionBundles.find(b => b.id === formData.subscriptionBundle)
  const totalPrice = selectedDevice ? (selectedDevice.price * formData.quantity) - (selectedBundle?.discount || 0) : 0

  const handleNext = async () => {
    if (activeStep === 0) {
      if (!formData.deviceId) {
        setError('Please select a device')
        return
      }
    } else if (activeStep === 1) {
      if (formData.includeSubscription && !formData.assignToBusiness) {
        setError('Please select or create a business for the subscription')
        return
      }
    } else if (activeStep === 2) {
      if (!formData.shippingStreet || !formData.shippingCity || !formData.shippingState || !formData.shippingZip) {
        setError('Please fill in all shipping fields')
        return
      }
    } else if (activeStep === 3) {
      setLoading(true)
      try {
        // TODO: Process payment and create order
        await new Promise(resolve => setTimeout(resolve, 2000))
        setActiveStep(activeStep + 1)
      } catch (err: any) {
        setError(err.message || 'Payment failed')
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
              Choose your Smart Mirror
            </Typography>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              {devices.map((device) => (
                <Grid item xs={12} md={6} key={device.id}>
                  <Card
                    sx={{
                      border: formData.deviceId === device.id ? 2 : 0,
                      borderColor: 'primary.main',
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                    onClick={() => handleChange('deviceId', device.id)}
                  >
                    {device.popular && (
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
                      <DevicesIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                      <Typography variant="h5" gutterBottom>
                        {device.name}
                      </Typography>
                      <Typography variant="h3" color="primary" gutterBottom>
                        ${device.price}
                      </Typography>
                      <Box sx={{ mt: 2 }}>
                        {device.features.map((feature) => (
                          <Typography key={feature} variant="body2" sx={{ mb: 0.5 }}>
                            • {feature}
                          </Typography>
                        ))}
                      </Box>
                    </CardContent>
                    <CardActions>
                      <Button
                        fullWidth
                        variant={formData.deviceId === device.id ? 'contained' : 'outlined'}
                      >
                        {formData.deviceId === device.id ? 'Selected' : 'Select'}
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
            <TextField
              type="number"
              label="Quantity"
              value={formData.quantity}
              onChange={(e) => handleChange('quantity', parseInt(e.target.value))}
              inputProps={{ min: 1, max: 10 }}
              sx={{ mt: 3, width: 150 }}
            />
          </Box>
        )
      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h6" gutterBottom>
              Add Subscription Bundle (Optional)
            </Typography>
            <FormControlLabel
              control={
                <Checkbox
                  checked={formData.includeSubscription}
                  onChange={(e) => {
                    handleChange('includeSubscription', e.target.checked)
                    if (!e.target.checked) {
                      handleChange('subscriptionBundle', 'NONE')
                    }
                  }}
                />
              }
              label="Include subscription with my device purchase"
            />
            {formData.includeSubscription && (
              <>
                <FormControl fullWidth>
                  <InputLabel>Select Bundle</InputLabel>
                  <Select
                    value={formData.subscriptionBundle}
                    label="Select Bundle"
                    onChange={(e) => handleChange('subscriptionBundle', e.target.value)}
                  >
                    {subscriptionBundles.filter(b => b.id !== 'NONE').map((bundle) => (
                      <MenuItem key={bundle.id} value={bundle.id}>
                        {bundle.name} (Save ${bundle.discount})
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Assign to Business</InputLabel>
                  <Select
                    value={formData.assignToBusiness}
                    label="Assign to Business"
                    onChange={(e) => handleChange('assignToBusiness', e.target.value)}
                  >
                    {businesses.map((biz) => (
                      <MenuItem key={biz.businessId} value={biz.businessId}>
                        {biz.businessName}
                      </MenuItem>
                    ))}
                    <MenuItem value="CREATE_NEW">+ Create New Business</MenuItem>
                  </Select>
                </FormControl>
                <Alert severity="info">
                  Device bundles provide better value! Get {selectedBundle?.months} months free.
                </Alert>
              </>
            )}
          </Box>
        )
      case 2:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h6" gutterBottom>
              Shipping Information
            </Typography>
            <TextField
              label="Street Address"
              required
              fullWidth
              value={formData.shippingStreet}
              onChange={(e) => handleChange('shippingStreet', e.target.value)}
            />
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  label="City"
                  required
                  fullWidth
                  value={formData.shippingCity}
                  onChange={(e) => handleChange('shippingCity', e.target.value)}
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label="State"
                  required
                  fullWidth
                  value={formData.shippingState}
                  onChange={(e) => handleChange('shippingState', e.target.value)}
                />
              </Grid>
              <Grid item xs={3}>
                <TextField
                  label="ZIP"
                  required
                  fullWidth
                  value={formData.shippingZip}
                  onChange={(e) => handleChange('shippingZip', e.target.value)}
                />
              </Grid>
            </Grid>
            <TextField
              label="Phone Number"
              required
              fullWidth
              value={formData.shippingPhone}
              onChange={(e) => handleChange('shippingPhone', e.target.value)}
            />
          </Box>
        )
      case 3:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h6" gutterBottom>
              Payment Information
            </Typography>
            <Card sx={{ bgcolor: 'background.default', p: 2, mb: 2 }}>
              <Typography variant="h5" color="primary">
                Order Total: ${totalPrice.toFixed(2)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {formData.quantity} x {selectedDevice?.name}
                {selectedBundle && selectedBundle.discount > 0 && ` + ${selectedBundle.name}`}
              </Typography>
            </Card>
            <TextField
              label="Card Number"
              required
              fullWidth
              value={formData.cardNumber}
              onChange={(e) => handleChange('cardNumber', e.target.value)}
              placeholder="1234 5678 9012 3456"
            />
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <TextField
                  label="Expiry"
                  required
                  fullWidth
                  value={formData.cardExpiry}
                  onChange={(e) => handleChange('cardExpiry', e.target.value)}
                  placeholder="MM/YY"
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="CVV"
                  required
                  fullWidth
                  value={formData.cardCvv}
                  onChange={(e) => handleChange('cardCvv', e.target.value)}
                  placeholder="123"
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  label="Billing ZIP"
                  required
                  fullWidth
                  value={formData.billingZip}
                  onChange={(e) => handleChange('billingZip', e.target.value)}
                />
              </Grid>
            </Grid>
          </Box>
        )
      case 4:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, py: 4 }}>
            <CheckIcon color="success" sx={{ fontSize: 80 }} />
            <Typography variant="h4" gutterBottom align="center">
              Order Placed Successfully!
            </Typography>
            <Typography variant="body1" color="text.secondary" align="center" sx={{ maxWidth: 600 }}>
              Your order for {formData.quantity} {selectedDevice?.name} has been confirmed. 
              You'll receive tracking information via email within 24 hours.
            </Typography>
            <Card sx={{ bgcolor: 'background.default', p: 3, width: '100%' }}>
              <Typography variant="h6" gutterBottom>
                Order Summary
              </Typography>
              <Typography variant="body2">Device: {selectedDevice?.name}</Typography>
              <Typography variant="body2">Quantity: {formData.quantity}</Typography>
              <Typography variant="body2">Total: ${totalPrice.toFixed(2)}</Typography>
              {formData.includeSubscription && (
                <Typography variant="body2" color="success.main">
                  ✓ Includes {selectedBundle?.name}
                </Typography>
              )}
            </Card>
          </Box>
        )
      default:
        return null
    }
  }

  return (
    <Container sx={{ py: 3, pb: 10 }}>
      <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mb: 1 }}>
        Buy a Device
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Purchase a smart mirror with optional subscription bundle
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
            {loading ? 'Processing...' : activeStep === 4 ? 'Go to Dashboard' : activeStep === 3 ? 'Place Order' : 'Continue'}
          </Button>
        </Stack>
      </Paper>
    </Container>
  )
}
