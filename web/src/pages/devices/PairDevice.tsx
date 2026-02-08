import { Container, Typography, Paper, Button } from '@mui/material'
import { useNavigate } from 'react-router-dom'

export function PairDevice() {
  const navigate = useNavigate()
  
  return (
    <Container sx={{ py: 3 }}>
      <Typography variant="h5" gutterBottom fontWeight="bold">
        Pair New Device
      </Typography>
      
      <Paper sx={{ p: 4, textAlign: 'center', mt: 3 }}>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          QR Code scanning feature coming soon!
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          For now, devices will be paired automatically in demo mode.
        </Typography>
        <Button variant="contained" onClick={() => navigate('/devices')}>
          Back to Devices
        </Button>
      </Paper>
    </Container>
  )
}
