import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  Menu,
  MenuItem,
  Divider,
  Chip,
  Box,
  Typography,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import {
  KeyboardArrowDown as ArrowDownIcon,
  Business as BusinessIcon,
  Add as AddIcon,
  GroupAdd as GroupAddIcon,
  Check as CheckIcon,
} from '@mui/icons-material'
import { useBusinessStore } from '../../stores/businessStore'

export function BusinessContextMenu() {
  const navigate = useNavigate()
  const { currentBusiness, businesses, setCurrentBusiness } = useBusinessStore()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const open = Boolean(anchorEl)

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleSelectBusiness = (business: any) => {
    setCurrentBusiness(business)
    handleClose()
  }

  const handleCreateBusiness = () => {
    handleClose()
    navigate('/business/create')
  }

  const handleJoinTeam = () => {
    handleClose()
    navigate('/business/join')
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'OWNER':
        return 'primary'
      case 'MANAGER':
        return 'secondary'
      case 'ADMIN':
        return 'info'
      default:
        return 'default'
    }
  }

  return (
    <>
      <Button
        color="inherit"
        onClick={handleClick}
        endIcon={<ArrowDownIcon />}
        sx={{ textTransform: 'none' }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <BusinessIcon />
          <Box sx={{ textAlign: 'left', display: { xs: 'none', sm: 'block' } }}>
            <Typography variant="body2" fontWeight="bold">
              {currentBusiness ? currentBusiness.businessName : 'No Business'}
            </Typography>
            {currentBusiness && (
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                {currentBusiness.role}
              </Typography>
            )}
          </Box>
        </Box>
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: { minWidth: 250, mt: 1 }
        }}
      >
        {businesses.length > 0 ? (
          <>
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="caption" color="text.secondary">
                YOUR BUSINESSES
              </Typography>
            </Box>
            {businesses.map((business) => (
              <MenuItem
                key={business.id}
                onClick={() => handleSelectBusiness(business)}
                selected={currentBusiness?.id === business.id}
              >
                <ListItemIcon>
                  {currentBusiness?.id === business.id && (
                    <CheckIcon fontSize="small" />
                  )}
                </ListItemIcon>
                <ListItemText>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="body2">{business.businessName}</Typography>
                    <Chip
                      label={business.role}
                      size="small"
                      color={getRoleBadgeColor(business.role)}
                      sx={{ height: 20 }}
                    />
                  </Box>
                </ListItemText>
              </MenuItem>
            ))}
            <Divider sx={{ my: 1 }} />
          </>
        ) : (
          <Box sx={{ px: 2, py: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              No businesses yet
            </Typography>
          </Box>
        )}

        <MenuItem onClick={handleCreateBusiness}>
          <ListItemIcon>
            <AddIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Create Business</ListItemText>
        </MenuItem>

        <MenuItem onClick={handleJoinTeam}>
          <ListItemIcon>
            <GroupAddIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Join Team</ListItemText>
        </MenuItem>
      </Menu>
    </>
  )
}
