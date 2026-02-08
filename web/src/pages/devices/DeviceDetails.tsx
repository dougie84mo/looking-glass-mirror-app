import { Container, Typography, Card, CardContent, Button, Box, Chip, CircularProgress, Alert, Divider } from '@mui/material'
import { useParams } from 'react-router-dom'
import { useQuery } from '@apollo/client'
import { GET_DEVICE } from '../../graphql/queries'
import { DEVICE_STATUS_COLORS } from '../../utils/constants'
import { formatDistanceToNow } from 'date-fns'

export function DeviceDetails() {
  const { id } = useParams()
  const { data, loading, error } = useQuery(GET_DEVICE, {
    variables: { id },
    pollInterval: 10000,
  })
  
  if (loading) {
    return (
      <Container sx={{ py: 3, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    )
  }
  
  if (error || !data?.device) {
    return (
      <Container sx={{ py: 3 }}>
        <Alert severity="error">
          Failed to load device details. Device may not exist or you don't have permission.
        </Alert>
      </Container>
    )
  }
  
  const device = data.device
  
  return (
    <Container sx={{ py: 3 }}>
      <Typography variant="h5" gutterBottom fontWeight="bold">
        Device Details
      </Typography>
      
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            {device.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 2 }}>
            {device.deviceId}
          </Typography>
          <Chip
            label={device.status.toUpperCase()}
            size="small"
            sx={{
              bgcolor: DEVICE_STATUS_COLORS[device.status],
              color: 'white',
              mb: 2,
            }}
          />
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="subtitle2" gutterBottom fontWeight="bold">
            Device Info
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            <strong>Location:</strong> {device.location?.name || 'None'}
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            <strong>Firmware:</strong> v{device.firmwareVersion}
          </Typography>
          
          <Divider sx={{ my: 2 }} />
          
          <Typography variant="subtitle2" gutterBottom fontWeight="bold">
            Health Metrics
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            <strong>CPU Usage:</strong> {device.health.cpuUsage.toFixed(1)}%
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            <strong>Memory Usage:</strong> {device.health.memoryUsage.toFixed(1)}%
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            <strong>Storage Usage:</strong> {device.health.storageUsage.toFixed(1)}%
          </Typography>
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            <strong>Uptime:</strong> {Math.floor(device.health.uptime / 3600)}h
          </Typography>
          <Typography variant="body2">
            <strong>Last Seen:</strong> {formatDistanceToNow(new Date(device.health.lastSeen), { addSuffix: true })}
          </Typography>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Remote Commands
          </Typography>
          <Box display="flex" flexDirection="column" gap={1}>
            <Button variant="contained" fullWidth>
              Restart Kiosk App
            </Button>
            <Button variant="contained" fullWidth>
              Reboot Device
            </Button>
            <Button variant="outlined" fullWidth>
              Run Self-Test
            </Button>
            <Button variant="outlined" fullWidth>
              Enter Maintenance Mode
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Container>
  )
}
