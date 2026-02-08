import { Container, Typography, Card, CardContent, Chip, Box, Fab, CircularProgress, Alert, Button, Grid } from '@mui/material'
import { Add as AddIcon, ShoppingCart as ShoppingCartIcon } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@apollo/client'
import { GET_DEVICES } from '../../graphql/queries'
import { DEVICE_STATUS_COLORS } from '../../utils/constants'
import { formatDistanceToNow } from 'date-fns'
import { useBusinessStore } from '../../stores/businessStore'

export function DeviceFleet() {
  const navigate = useNavigate()
  const { currentBusiness } = useBusinessStore()
  const { data, loading, error } = useQuery(GET_DEVICES, {
    pollInterval: 30000,
    skip: !currentBusiness,
  })
  
  if (loading) {
    return (
      <Container sx={{ py: 3, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    )
  }
  
  if (error) {
    return (
      <Container sx={{ py: 3 }}>
        <Alert severity="error">
          Failed to load devices. Please try again.
          <br />
          <Typography variant="caption" component="div" sx={{ mt: 1 }}>
            Error: {error.message}
          </Typography>
        </Alert>
      </Container>
    )
  }
  
  const devices = data?.devices || []
  
  if (!currentBusiness) {
    return (
      <Container sx={{ py: 3 }}>
        <Typography variant="h5" gutterBottom fontWeight="bold">
          Device Management
        </Typography>
        <Alert severity="info" sx={{ mb: 3 }}>
          You can purchase and manage devices even without a business. Devices can be paired to businesses later.
        </Alert>
        
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Card sx={{ cursor: 'pointer' }} onClick={() => navigate('/devices/buy')}>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <ShoppingCartIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6">Purchase Devices</Typography>
                <Typography variant="body2" color="text.secondary">
                  Buy smart mirrors with optional subscription bundles
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Card sx={{ cursor: 'pointer' }} onClick={() => navigate('/devices/pair')}>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <AddIcon sx={{ fontSize: 48, color: 'secondary.main', mb: 2 }} />
                <Typography variant="h6">Pair a Device</Typography>
                <Typography variant="body2" color="text.secondary">
                  Connect an existing smart mirror to your account
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    )
  }
  
  return (
    <Container sx={{ py: 3, pb: 10 }}>
      <Typography variant="h5" gutterBottom fontWeight="bold">
        Device Fleet
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {currentBusiness.businessName} • {devices.length} device{devices.length !== 1 ? 's' : ''} total
      </Typography>
      
      {devices.length === 0 ? (
        <Box>
          <Card sx={{ textAlign: 'center', py: 4, mb: 3 }}>
            <CardContent>
              <Typography variant="body1" color="text.secondary" gutterBottom>
                No devices paired yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Get started by purchasing or pairing a device
              </Typography>
            </CardContent>
          </Card>
          
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<ShoppingCartIcon />}
                onClick={() => navigate('/devices/buy')}
              >
                Buy Device
              </Button>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<AddIcon />}
                onClick={() => navigate('/devices/pair')}
              >
                Pair Device
              </Button>
            </Grid>
          </Grid>
        </Box>
      ) : (
        devices.map((device: any) => (
          <Card
            key={device.id}
            sx={{ mb: 2, cursor: 'pointer' }}
            onClick={() => navigate(`/devices/${device.id}`)}
          >
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="h6">{device.name}</Typography>
                <Chip
                  label={device.status.toUpperCase()}
                  size="small"
                  sx={{
                    bgcolor: DEVICE_STATUS_COLORS[device.status],
                    color: 'white',
                  }}
                />
              </Box>
              {device.location && (
                <Typography variant="body2" color="text.secondary">
                  📍 {device.location.name}
                </Typography>
              )}
              <Typography variant="body2" color="text.secondary">
                🔧 Firmware: v{device.firmwareVersion}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                🕐 Last seen: {formatDistanceToNow(new Date(device.health.lastSeen), { addSuffix: true })}
              </Typography>
            </CardContent>
          </Card>
        ))
      )}
      
      <Fab
        color="primary"
        sx={{ position: 'fixed', bottom: 76, right: 16 }}
        onClick={() => navigate('/devices/pair')}
      >
        <AddIcon />
      </Fab>
    </Container>
  )
}
