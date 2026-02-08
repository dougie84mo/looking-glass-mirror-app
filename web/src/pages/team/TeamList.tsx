import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Alert,
  Fab,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  Box,
} from '@mui/material'
import {
  Add as AddIcon,
  GroupAdd as GroupAddIcon,
  QrCode as QrCodeIcon,
} from '@mui/icons-material'
import { useQuery } from '@apollo/client'
import { GET_EMPLOYEES } from '../../graphql/queries'
import { ROLE_LABELS } from '../../utils/constants'
import { useBusinessStore } from '../../stores/businessStore'

export function TeamList() {
  const navigate = useNavigate()
  const { currentBusiness } = useBusinessStore()
  const [speedDialOpen, setSpeedDialOpen] = useState(false)
  
  // Don't query if no business selected
  const { data, loading, error } = useQuery(GET_EMPLOYEES, {
    skip: !currentBusiness,
  })
  
  const handleCreateTeam = () => {
    setSpeedDialOpen(false)
    navigate('/business/create')
  }

  const handleSendInvite = () => {
    setSpeedDialOpen(false)
    navigate('/teams/invite')
  }

  const actions = [
    { icon: <GroupAddIcon />, name: 'Create a Team', onClick: handleCreateTeam },
    { icon: <QrCodeIcon />, name: 'Send Invite Code', onClick: handleSendInvite },
  ]

  if (!currentBusiness) {
    return (
      <Container sx={{ py: 3 }}>
        <Alert severity="info">
          Please select a business from the menu to view team members, or create a new team.
        </Alert>
        <Box sx={{ mt: 3 }}>
          <Card sx={{ cursor: 'pointer' }} onClick={() => navigate('/business/create')}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <GroupAddIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6">Create Your First Team</Typography>
              <Typography variant="body2" color="text.secondary">
                Set up your business and start inviting team members
              </Typography>
            </CardContent>
          </Card>
        </Box>
      </Container>
    )
  }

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
          Failed to load team members. Please try again.
          <br />
          <Typography variant="caption" component="div" sx={{ mt: 1 }}>
            Error: {error.message}
          </Typography>
        </Alert>
      </Container>
    )
  }
  
  const employees = data?.employees || []
  
  return (
    <Container sx={{ py: 3, pb: 10 }}>
      <Typography variant="h5" gutterBottom fontWeight="bold">
        Team Members
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {currentBusiness.businessName} • {employees.length} member{employees.length !== 1 ? 's' : ''}
      </Typography>
      
      {employees.length === 0 ? (
        <Card sx={{ textAlign: 'center', py: 4 }}>
          <CardContent>
            <Typography variant="body1" color="text.secondary">
              No team members yet. Invite your first team member!
            </Typography>
          </CardContent>
        </Card>
      ) : (
        employees.map((member: any) => (
          <Card key={member.id} sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {member.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {member.email}
              </Typography>
              <Chip label={member.role || 'EMPLOYEE'} size="small" color="primary" />
            </CardContent>
          </Card>
        ))
      )}

      <SpeedDial
        ariaLabel="Team actions"
        sx={{ position: 'fixed', bottom: 80, right: 16 }}
        icon={<SpeedDialIcon />}
        open={speedDialOpen}
        onOpen={() => setSpeedDialOpen(true)}
        onClose={() => setSpeedDialOpen(false)}
      >
        {actions.map((action) => (
          <SpeedDialAction
            key={action.name}
            icon={action.icon}
            tooltipTitle={action.name}
            onClick={action.onClick}
          />
        ))}
      </SpeedDial>
    </Container>
  )
}
