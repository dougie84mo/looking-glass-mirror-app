import { useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActionArea,
  Box,
} from '@mui/material'
import {
  Business as BusinessIcon,
  GroupAdd as GroupAddIcon,
  Devices as DevicesIcon,
  Subscriptions as SubscriptionsIcon,
} from '@mui/icons-material'

export function EmptyStateDashboard() {
  const navigate = useNavigate()

  const pathways = [
    {
      title: 'Create a Business',
      description: 'Set up your salon, spa, or barber shop',
      icon: <BusinessIcon sx={{ fontSize: 48, color: 'primary.main' }} />,
      path: '/business/create',
    },
    {
      title: 'Join a Team',
      description: 'Enter an invite code to join an existing business',
      icon: <GroupAddIcon sx={{ fontSize: 48, color: 'secondary.main' }} />,
      path: '/business/join',
    },
    {
      title: 'Buy a Device',
      description: 'Purchase a smart mirror (includes subscription options)',
      icon: <DevicesIcon sx={{ fontSize: 48, color: 'success.main' }} />,
      path: '/devices/buy',
    },
    {
      title: 'Choose a Plan',
      description: 'Select a subscription plan (device bundles available)',
      icon: <SubscriptionsIcon sx={{ fontSize: 48, color: 'info.main' }} />,
      path: '/subscription/create',
    },
  ]

  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h3" gutterBottom fontWeight="bold">
          Welcome to Smart Mirror
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          Get started by choosing an option below
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {pathways.map((pathway) => (
          <Grid item xs={12} sm={6} key={pathway.title}>
            <Card
              sx={{
                height: '100%',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: 6,
                },
              }}
            >
              <CardActionArea
                onClick={() => navigate(pathway.path)}
                sx={{ height: '100%', p: 3 }}
              >
                <CardContent>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      gap: 2,
                    }}
                  >
                    {pathway.icon}
                    <Typography variant="h5" fontWeight="bold">
                      {pathway.title}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      {pathway.description}
                    </Typography>
                  </Box>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 6, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Need help getting started? Contact our support team
        </Typography>
      </Box>
    </Container>
  )
}
