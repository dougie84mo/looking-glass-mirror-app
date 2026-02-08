import { Container, Typography, Grid, Card, CardContent, Box, CircularProgress, Alert } from '@mui/material'
import { Devices, People } from '@mui/icons-material'
import { useQuery } from '@apollo/client'
import { GET_DASHBOARD_DATA } from '../../graphql/queries'
import { useBusinessStore } from '../../stores/businessStore'
import { EmptyStateDashboard } from './EmptyStateDashboard'

export function Dashboard() {
  const { currentBusiness } = useBusinessStore()
  
  // If no business is selected, show empty state
  if (!currentBusiness) {
    return <EmptyStateDashboard />
  }
  
  const { data, loading, error } = useQuery(GET_DASHBOARD_DATA, {
    pollInterval: 30000, // Refresh every 30 seconds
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
          Failed to load dashboard data. Please try again.
          <br />
          <Typography variant="caption" component="div" sx={{ mt: 1 }}>
            Error: {error.message}
          </Typography>
        </Alert>
      </Container>
    )
  }
  
  const devices = data?.devices || []
  const employees = data?.employees || []
  const onlineDevices = devices.filter((d: any) => d.status === 'online').length
  const totalDevices = devices.length

  // Mock activity feed data
  const activityFeed = [
    {
      id: 1,
      type: 'appointment',
      avatar: 'SJ',
      title: 'Sarah Johnson completed a haircut',
      subtitle: 'with Jane Smith (Stylist)',
      timestamp: '2 min ago',
      color: '#4caf50',
    },
    {
      id: 2,
      type: 'booking',
      avatar: 'MD',
      title: 'New appointment booked',
      subtitle: 'Mike Davis with John Doe • Tomorrow at 11:30 AM',
      timestamp: '15 min ago',
      color: '#2196f3',
    },
    {
      id: 3,
      type: 'review',
      avatar: 'JL',
      title: 'Jane left 5 stars',
      subtitle: '"Amazing service! Will definitely come back"',
      timestamp: '3 hours ago',
      color: '#ff9800',
    },
    {
      id: 4,
      type: 'team',
      avatar: 'AB',
      title: 'Alex joined the team',
      subtitle: 'Welcome our new Barber!',
      timestamp: '1 day ago',
      color: '#9c27b0',
    },
  ]
  
  return (
    <Container sx={{ py: 3, maxWidth: 'md' }}>
      {/* Welcome Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Welcome back! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's what's happening at {currentBusiness.businessName}
        </Typography>
      </Box>

      {/* Quick Stats Bar */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={6} sm={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h5" fontWeight="bold">
                8
              </Typography>
              <Typography variant="caption">Today's Appointments</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h5" fontWeight="bold">
                $425
              </Typography>
              <Typography variant="caption">Today's Revenue</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h5" fontWeight="bold">
                {employees.length}
              </Typography>
              <Typography variant="caption">Team Active</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6} sm={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white' }}>
            <CardContent sx={{ textAlign: 'center', py: 2 }}>
              <Typography variant="h5" fontWeight="bold">
                4.8 ⭐
              </Typography>
              <Typography variant="caption">Satisfaction</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Activity Feed */}
      <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
        Recent Activity
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {activityFeed.map((activity) => (
          <Card key={activity.id} sx={{ '&:hover': { boxShadow: 4 }, transition: 'all 0.3s' }}>
            <CardContent>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    bgcolor: activity.color,
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    flexShrink: 0,
                  }}
                >
                  {activity.avatar}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body1" fontWeight="bold">
                    {activity.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                    {activity.subtitle}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {activity.timestamp}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Top Performers */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
          Top Performers This Month
        </Typography>
        <Card>
          <CardContent>
            {[
              { name: 'Jane Smith', appointments: 45, revenue: 2850 },
              { name: 'John Doe', appointments: 38, revenue: 2100 },
              { name: 'Alex Brown', appointments: 32, revenue: 1920 },
            ].map((performer, index) => (
              <Box
                key={performer.name}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  py: 2,
                  borderBottom: index < 2 ? 1 : 0,
                  borderColor: 'divider',
                }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    bgcolor: index === 0 ? '#ffd700' : index === 1 ? '#c0c0c0' : '#cd7f32',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                  }}
                >
                  #{index + 1}
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="body1" fontWeight="bold">
                    {performer.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {performer.appointments} appointments • ${performer.revenue}
                  </Typography>
                </Box>
              </Box>
            ))}
          </CardContent>
        </Card>
      </Box>
    </Container>
  )
}
