import { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import {
  Container,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
} from '@mui/material'
import { CheckCircle, Warning, Error as ErrorIcon } from '@mui/icons-material'
import { GET_SUBSCRIPTION, GET_INVOICES } from '../../graphql/queries/billing'
import { UPDATE_SUBSCRIPTION, CANCEL_SUBSCRIPTION } from '../../graphql/mutations/billing'

const plans = [
  { id: 'STARTER', name: 'Starter', price: 29, devices: 1 },
  { id: 'PRO', name: 'Pro', price: 99, devices: 5 },
  { id: 'ENTERPRISE', name: 'Enterprise', price: 299, devices: 25 },
]

export function Subscription() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [showCancelDialog, setShowCancelDialog] = useState(false)
  const [error, setError] = useState('')

  const { data: subData, loading: subLoading } = useQuery(GET_SUBSCRIPTION)
  const { data: invoicesData } = useQuery(GET_INVOICES)

  const [updateSubscription, { loading: updating }] = useMutation(UPDATE_SUBSCRIPTION, {
    refetchQueries: [{ query: GET_SUBSCRIPTION }],
  })

  const [cancelSubscription, { loading: canceling }] = useMutation(CANCEL_SUBSCRIPTION, {
    refetchQueries: [{ query: GET_SUBSCRIPTION }],
  })

  const currentPlan = subData?.subscription?.plan || subData?.viewer?.tenant?.plan || 'STARTER'
  const status = subData?.subscription?.status || 'active'
  const cancelAtPeriodEnd = subData?.subscription?.cancelAtPeriodEnd || false

  const handleUpgrade = async () => {
    if (!selectedPlan) return

    try {
      setError('')
      const result = await updateSubscription({ variables: { plan: selectedPlan } })
      
      if (result.data?.updateSubscription?.success) {
        setSelectedPlan(null)
        alert('Subscription updated successfully!')
      } else {
        const errorMsg = result.data?.updateSubscription?.errors?.[0]?.message || 'Update failed'
        setError(errorMsg)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update subscription')
    }
  }

  const handleCancel = async () => {
    try {
      setError('')
      const result = await cancelSubscription()
      
      if (result.data?.cancelSubscription?.success) {
        setShowCancelDialog(false)
        alert('Subscription will be canceled at the end of the billing period')
      } else {
        const errorMsg = result.data?.cancelSubscription?.errors?.[0]?.message || 'Cancellation failed'
        setError(errorMsg)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to cancel subscription')
    }
  }

  const getStatusChip = () => {
    if (cancelAtPeriodEnd) {
      return <Chip label="Canceling" color="warning" icon={<Warning />} />
    }
    switch (status) {
      case 'active':
        return <Chip label="Active" color="success" icon={<CheckCircle />} />
      case 'past_due':
        return <Chip label="Past Due" color="error" icon={<ErrorIcon />} />
      default:
        return <Chip label={status} />
    }
  }

  if (subLoading) {
    return (
      <Container sx={{ py: 3, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    )
  }

  return (
    <Container sx={{ py: 3 }}>
      <Typography variant="h5" gutterBottom fontWeight="bold">
        Subscription & Billing
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Current Plan */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6">Current Plan</Typography>
            {getStatusChip()}
          </Box>
          <Typography variant="h4" color="primary" gutterBottom>
            {plans.find((p) => p.id === currentPlan)?.name || 'Unknown'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Up to {plans.find((p) => p.id === currentPlan)?.devices || 1} devices
          </Typography>
          {cancelAtPeriodEnd && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Your subscription will be canceled at the end of the current billing period.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Plan Selection */}
      <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
        Available Plans
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {plans.map((plan) => (
          <Grid item xs={12} md={4} key={plan.id}>
            <Card
              sx={{
                border: plan.id === currentPlan ? 2 : 0,
                borderColor: 'primary.main',
                height: '100%',
              }}
            >
              <CardContent>
                <Typography variant="h6">{plan.name}</Typography>
                <Typography variant="h4" color="primary">
                  ${plan.price}
                  <Typography component="span" variant="body2" color="text.secondary">
                    /month
                  </Typography>
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Up to {plan.devices} {plan.devices === 1 ? 'device' : 'devices'}
                </Typography>
              </CardContent>
              <CardActions>
                {plan.id === currentPlan ? (
                  <Button fullWidth disabled>
                    Current Plan
                  </Button>
                ) : (
                  <Button
                    fullWidth
                    variant={selectedPlan === plan.id ? 'contained' : 'outlined'}
                    onClick={() => setSelectedPlan(plan.id)}
                    disabled={updating}
                  >
                    {selectedPlan === plan.id ? 'Selected' : 'Select'}
                  </Button>
                )}
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {selectedPlan && selectedPlan !== currentPlan && (
        <Box sx={{ mb: 4, display: 'flex', gap: 2 }}>
          <Button variant="contained" onClick={handleUpgrade} disabled={updating}>
            {updating ? 'Updating...' : 'Confirm Change'}
          </Button>
          <Button onClick={() => setSelectedPlan(null)}>Cancel</Button>
        </Box>
      )}

      {/* Invoice History */}
      <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
        Invoice History
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {invoicesData?.invoices?.map((invoice: any) => (
              <TableRow key={invoice.id}>
                <TableCell>{new Date(invoice.date * 1000).toLocaleDateString()}</TableCell>
                <TableCell>${invoice.amount.toFixed(2)}</TableCell>
                <TableCell>
                  <Chip label={invoice.status} size="small" color={invoice.status === 'paid' ? 'success' : 'default'} />
                </TableCell>
                <TableCell>
                  {invoice.pdfUrl && (
                    <Button size="small" href={invoice.pdfUrl} target="_blank">
                      View PDF
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {(!invoicesData?.invoices || invoicesData.invoices.length === 0) && (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No invoices yet
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Cancel Subscription */}
      {!cancelAtPeriodEnd && (
        <Box sx={{ mt: 4 }}>
          <Button variant="outlined" color="error" onClick={() => setShowCancelDialog(true)}>
            Cancel Subscription
          </Button>
        </Box>
      )}

      {/* Cancel Confirmation Dialog */}
      <Dialog open={showCancelDialog} onClose={() => setShowCancelDialog(false)}>
        <DialogTitle>Cancel Subscription?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to cancel your subscription? Your access will continue until the end of the current billing period.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCancelDialog(false)}>Keep Subscription</Button>
          <Button onClick={handleCancel} color="error" disabled={canceling}>
            {canceling ? 'Canceling...' : 'Yes, Cancel'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  )
}
