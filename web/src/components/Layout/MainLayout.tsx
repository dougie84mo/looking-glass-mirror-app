import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Paper,
} from '@mui/material'
import {
  Dashboard as DashboardIcon,
  CalendarMonth as CalendarMonthIcon,
  People as PeopleIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material'
import { useAuthStore } from '../../stores/authStore'
import { BusinessContextMenu } from './BusinessContextMenu'

export function MainLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { logout: auth0Logout } = useAuth0()
  const { logout } = useAuthStore()
  
  const handleLogout = () => {
    logout()
    auth0Logout({
      logoutParams: {
        returnTo: window.location.origin + '/login'
      }
    })
  }
  
  const getActiveTab = () => {
    if (location.pathname.startsWith('/teams')) return '/teams'
    if (location.pathname.startsWith('/appointments')) return '/appointments'
    if (location.pathname.startsWith('/settings')) return '/settings'
    return '/dashboard'
  }
  
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" sx={{ mr: 2, display: { xs: 'none', sm: 'block' } }}>
            Smart Mirror
          </Typography>
          <Box sx={{ flexGrow: 1 }}>
            <BusinessContextMenu />
          </Box>
          <IconButton color="inherit" onClick={handleLogout}>
            <LogoutIcon />
          </IconButton>
        </Toolbar>
      </AppBar>
      
      <Box sx={{ flex: 1, overflow: 'auto', pb: 7 }}>
        <Outlet />
      </Box>
      
      <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0 }} elevation={3}>
        <BottomNavigation
          value={getActiveTab()}
          onChange={(_, newValue) => navigate(newValue)}
          showLabels
        >
          <BottomNavigationAction
            label="Dashboard"
            value="/dashboard"
            icon={<DashboardIcon />}
          />
          <BottomNavigationAction
            label="Teams"
            value="/teams"
            icon={<PeopleIcon />}
          />
          <BottomNavigationAction
            label="Appointments"
            value="/appointments"
            icon={<CalendarMonthIcon />}
          />
          <BottomNavigationAction
            label="Settings"
            value="/settings"
            icon={<SettingsIcon />}
          />
        </BottomNavigation>
      </Paper>
    </Box>
  )
}
