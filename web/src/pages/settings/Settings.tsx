import { useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Divider,
  Paper,
} from '@mui/material'
import {
  Devices as DevicesIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  Subscriptions as SubscriptionsIcon,
  Payment as PaymentIcon,
  ChevronRight as ChevronRightIcon,
  ShoppingCart as ShoppingCartIcon,
} from '@mui/icons-material'
import { useBusinessStore } from '../../stores/businessStore'

export function Settings() {
  const navigate = useNavigate()
  const { currentBusiness } = useBusinessStore()

  const settingsSections = [
    {
      title: 'Device Management',
      description: 'Manage smart mirrors and configuration',
      icon: <DevicesIcon color="primary" />,
      path: '/devices',
      requiresBusiness: false,
    },
    {
      title: 'Purchase Devices',
      description: 'Buy new smart mirror devices',
      icon: <ShoppingCartIcon color="primary" />,
      path: '/devices/buy',
      requiresBusiness: false,
    },
    {
      title: 'Team Management',
      description: 'Manage members, roles, and permissions',
      icon: <PeopleIcon color="secondary" />,
      path: '/settings/team',
      requiresBusiness: true,
    },
    {
      title: 'Account Settings',
      description: 'Business profile and locations',
      icon: <BusinessIcon color="success" />,
      path: '/settings/account',
      requiresBusiness: true,
    },
    {
      title: 'Profile Settings',
      description: 'Personal information and security',
      icon: <PersonIcon color="info" />,
      path: '/settings/profile',
      requiresBusiness: false,
    },
    {
      title: 'Subscription',
      description: 'Current plan and usage statistics',
      icon: <SubscriptionsIcon color="warning" />,
      path: '/subscription/create',
      requiresBusiness: false,
    },
    {
      title: 'Payments',
      description: 'Payment methods and billing history',
      icon: <PaymentIcon color="error" />,
      path: '/settings/payments',
      requiresBusiness: true,
    },
  ]

  const handleNavigate = (path: string, requiresBusiness: boolean) => {
    navigate(path)
  }

  return (
    <Container sx={{ py: 3 }}>
      <Typography variant="h5" gutterBottom fontWeight="bold" sx={{ mb: 1 }}>
        Settings
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {currentBusiness ? currentBusiness.businessName : 'Manage your account'}
      </Typography>
      
      <Paper>
        <List sx={{ py: 0 }}>
          {settingsSections.map((section, index) => (
            <Box key={section.title}>
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleNavigate(section.path, section.requiresBusiness)}
                  sx={{ py: 2 }}
                >
                  <ListItemIcon sx={{ minWidth: 48 }}>
                    {section.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={section.title}
                    secondary={section.description}
                    primaryTypographyProps={{ fontWeight: 'medium' }}
                  />
                  <ChevronRightIcon color="action" />
                </ListItemButton>
              </ListItem>
              {index < settingsSections.length - 1 && <Divider />}
            </Box>
          ))}
        </List>
      </Paper>

      <Box sx={{ mt: 4, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Smart Mirror Platform • Version 0.2.0
        </Typography>
      </Box>
    </Container>
  )
}
