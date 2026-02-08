import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { useAuthStore } from '../stores/authStore';
import { PermissionService, Permission } from '../services/permissionService';
import { Role } from '../types/models';

interface RoleGateProps {
  children: React.ReactNode;
  requiredPermission?: Permission;
  requiredRole?: Role;
  fallback?: React.ReactNode;
  hideWhenDenied?: boolean;
}

/**
 * RoleGate component - HOC for permission-based UI rendering
 * 
 * Usage:
 * <RoleGate requiredPermission={Permission.PAIR_DEVICE}>
 *   <Button>Pair Device</Button>
 * </RoleGate>
 * 
 * <RoleGate requiredRole="owner" fallback={<Text>Owners only</Text>}>
 *   <BillingSection />
 * </RoleGate>
 */
export const RoleGate: React.FC<RoleGateProps> = ({
  children,
  requiredPermission,
  requiredRole,
  fallback,
  hideWhenDenied = false,
}) => {
  const { user } = useAuthStore();
  
  if (!user) {
    return hideWhenDenied ? null : (
      fallback || (
        <View style={styles.container}>
          <Text variant="bodyMedium" style={styles.text}>
            Please log in to access this feature
          </Text>
        </View>
      )
    );
  }
  
  // Check permission if specified
  if (requiredPermission) {
    const hasPermission = PermissionService.hasPermission(user, requiredPermission);
    if (!hasPermission) {
      return hideWhenDenied ? null : (
        fallback || (
          <View style={styles.container}>
            <Text variant="bodyMedium" style={styles.text}>
              You don't have permission to access this feature
            </Text>
          </View>
        )
      );
    }
  }
  
  // Check role if specified
  if (requiredRole && user.role !== requiredRole) {
    return hideWhenDenied ? null : (
      fallback || (
        <View style={styles.container}>
          <Text variant="bodyMedium" style={styles.text}>
            This feature is only available to {requiredRole}s
          </Text>
        </View>
      )
    );
  }
  
  return <>{children}</>;
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    alignItems: 'center',
  },
  text: {
    color: '#757575',
    textAlign: 'center',
  },
});
