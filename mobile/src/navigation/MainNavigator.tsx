import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { DrawerParamList, MainTabParamList } from './types';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { DeviceNavigator } from './DeviceNavigator';
import { TeamNavigator } from './TeamNavigator';
import { SettingsNavigator } from './SettingsNavigator';
import { SubscriptionScreen } from '../screens/billing/SubscriptionScreen';
import { useAuthStore } from '../stores/authStore';
import { PermissionService, Permission } from '../services/permissionService';

const Tab = createBottomTabNavigator<MainTabParamList>();
const Drawer = createDrawerNavigator<DrawerParamList>();

const TabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#757575',
      }}>
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Icon name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Devices"
        component={DeviceNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Devices',
          tabBarIcon: ({ color, size }) => (
            <Icon name="monitor" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Team"
        component={TeamNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Team',
          tabBarIcon: ({ color, size }) => (
            <Icon name="account-group" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => (
            <Icon name="cog" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export const MainNavigator: React.FC = () => {
  const { user } = useAuthStore();
  const canViewBilling = PermissionService.hasPermission(user, Permission.VIEW_BILLING);
  
  return (
    <Drawer.Navigator>
      <Drawer.Screen
        name="MainTabs"
        component={TabNavigator}
        options={{ headerShown: false, title: 'Smart Mirror' }}
      />
      {canViewBilling && (
        <Drawer.Screen
          name="Billing"
          component={SubscriptionScreen}
          options={{ title: 'Subscription & Billing' }}
        />
      )}
    </Drawer.Navigator>
  );
};
