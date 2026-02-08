import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Chip,
  IconButton,
  Button,
  Tabs,
  Tab,
  Grid,
  Avatar,
  Fab,
  Alert,
} from '@mui/material'
import {
  Add as AddIcon,
  CalendarToday as CalendarIcon,
  List as ListIcon,
  Person as PersonIcon,
} from '@mui/icons-material'
import { useBusinessStore } from '../../stores/businessStore'

interface Appointment {
  id: string
  customerName: string
  employeeName: string
  service: string
  startTime: string
  endTime: string
  status: 'SCHEDULED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
  price: number
}

// Mock data
const mockAppointments: Appointment[] = [
  {
    id: '1',
    customerName: 'Sarah Johnson',
    employeeName: 'Jane Smith',
    service: 'Haircut & Style',
    startTime: '2024-01-15T10:00:00',
    endTime: '2024-01-15T11:00:00',
    status: 'CONFIRMED',
    price: 65,
  },
  {
    id: '2',
    customerName: 'Mike Davis',
    employeeName: 'John Doe',
    service: 'Beard Trim',
    startTime: '2024-01-15T11:30:00',
    endTime: '2024-01-15T12:00:00',
    status: 'SCHEDULED',
    price: 25,
  },
  {
    id: '3',
    customerName: 'Emily Brown',
    employeeName: 'Jane Smith',
    service: 'Color Treatment',
    startTime: '2024-01-15T14:00:00',
    endTime: '2024-01-15T16:00:00',
    status: 'IN_PROGRESS',
    price: 150,
  },
]

export function Appointments() {
  const navigate = useNavigate()
  const { currentBusiness } = useBusinessStore()
  const [view, setView] = useState<'calendar' | 'list'>('list')
  const [appointments] = useState<Appointment[]>(mockAppointments)

  if (!currentBusiness) {
    return (
      <Container sx={{ py: 3 }}>
        <Alert severity="info">
          Please select a business from the menu to view appointments.
        </Alert>
      </Container>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'success'
      case 'SCHEDULED':
        return 'info'
      case 'IN_PROGRESS':
        return 'warning'
      case 'COMPLETED':
        return 'default'
      case 'CANCELLED':
        return 'error'
      default:
        return 'default'
    }
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <Container sx={{ py: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">
          Appointments
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton
            color={view === 'calendar' ? 'primary' : 'default'}
            onClick={() => setView('calendar')}
          >
            <CalendarIcon />
          </IconButton>
          <IconButton
            color={view === 'list' ? 'primary' : 'default'}
            onClick={() => setView('list')}
          >
            <ListIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="primary" fontWeight="bold">
                {appointments.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Today
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {appointments.filter(a => a.status === 'CONFIRMED').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Confirmed
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="warning.main" fontWeight="bold">
                {appointments.filter(a => a.status === 'IN_PROGRESS').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                In Progress
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Typography variant="h4" color="text.primary" fontWeight="bold">
                ${appointments.reduce((sum, a) => sum + a.price, 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Revenue
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {view === 'list' ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {appointments.map((appointment) => (
            <Card key={appointment.id} sx={{ cursor: 'pointer' }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box sx={{ display: 'flex', gap: 2, flex: 1 }}>
                    <Avatar>
                      <PersonIcon />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" fontWeight="bold">
                        {appointment.customerName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {appointment.service} • {appointment.employeeName}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mt: 1, alignItems: 'center' }}>
                        <Chip
                          label={appointment.status.replace('_', ' ')}
                          size="small"
                          color={getStatusColor(appointment.status)}
                        />
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(appointment.startTime)} • {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                  <Typography variant="h6" fontWeight="bold" color="primary">
                    ${appointment.price}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      ) : (
        <Card>
          <CardContent>
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <CalendarIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                Calendar View Coming Soon
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Full calendar integration with day, week, and month views
              </Typography>
            </Box>
          </CardContent>
        </Card>
      )}

      <Fab
        color="primary"
        sx={{ position: 'fixed', bottom: 80, right: 16 }}
        onClick={() => navigate('/appointments/create')}
      >
        <AddIcon />
      </Fab>
    </Container>
  )
}
