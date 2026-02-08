import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Box } from '@mui/material'
import { useAuthStore } from './stores/authStore'
import { Login } from './pages/auth/Login'
import { Callback } from './pages/auth/Callback'
import { Debug } from './pages/auth/Debug'
import { Dashboard } from './pages/dashboard/Dashboard'
import { DeviceFleet } from './pages/devices/DeviceFleet'
import { DeviceDetails } from './pages/devices/DeviceDetails'
import { PairDevice } from './pages/devices/PairDevice'
import { BuyDevice } from './pages/devices/BuyDevice'
import { TeamList } from './pages/team/TeamList'
import { SendInvite } from './pages/team/SendInvite'
import { Settings } from './pages/settings/Settings'
import { Subscription } from './pages/billing/Subscription'
import { CreateBusiness } from './pages/business/CreateBusiness'
import { JoinTeam } from './pages/business/JoinTeam'
import { JoinTeamPublic } from './pages/business/JoinTeamPublic'
import { CreateSubscription } from './pages/subscription/CreateSubscription'
import { Appointments } from './pages/appointments/Appointments'
import { MainLayout } from './components/Layout/MainLayout'
import { ProtectedRoute } from './components/Auth/ProtectedRoute'

function App() {
  const { isLoading } = useAuthStore()

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        Loading...
      </Box>
    )
  }

  return (
    <div className="mobile-container">
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/callback" element={<Callback />} />
        <Route path="/debug" element={<Debug />} />
        
        {/* Public invitation acceptance */}
        <Route path="/join/:inviteToken" element={<JoinTeamPublic />} />
        
        {/* Protected routes in main layout */}
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Setup flows (now inside main layout for consistent navigation) */}
          <Route path="/business/create" element={<CreateBusiness />} />
          <Route path="/business/join" element={<JoinTeam />} />
          <Route path="/devices/buy" element={<BuyDevice />} />
          <Route path="/subscription/create" element={<CreateSubscription />} />
          
          {/* Teams routes */}
          <Route path="/teams" element={<TeamList />} />
          <Route path="/teams/invite" element={<SendInvite />} />
          
          {/* Appointments routes */}
          <Route path="/appointments" element={<Appointments />} />
          
          {/* Settings hub with subsections */}
          <Route path="/settings" element={<Settings />} />
          
          {/* Device routes */}
          <Route path="/devices" element={<DeviceFleet />} />
          <Route path="/devices/:id" element={<DeviceDetails />} />
          <Route path="/devices/pair" element={<PairDevice />} />
          
          <Route path="/billing" element={<Subscription />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
