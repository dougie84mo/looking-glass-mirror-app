import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { DrawerNavigationProp } from '@react-navigation/drawer';
import { RouteProp } from '@react-navigation/native';

// Root Stack
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

// Auth Stack
export type AuthStackParamList = {
  Splash: undefined;
  Login: undefined;
  Onboarding: undefined;
};

// Main Tab Navigator
export type MainTabParamList = {
  Dashboard: undefined;
  Devices: undefined;
  Team: undefined;
  Settings: undefined;
};

// Device Stack
export type DeviceStackParamList = {
  DeviceFleet: undefined;
  DeviceDetails: { deviceId: string };
  PairDevice: undefined;
};

// Team Stack
export type TeamStackParamList = {
  EmployeeList: undefined;
  InviteEmployee: undefined;
};

// Settings Stack
export type SettingsStackParamList = {
  BusinessSettings: undefined;
  LocationManagement: undefined;
  ServicesAndPricing: undefined;
  TipsAndTaxes: undefined;
  PortfolioPolicies: undefined;
};

// Drawer Navigator
export type DrawerParamList = {
  MainTabs: undefined;
  Billing: undefined;
};

// Navigation Props
export type RootNavigationProp = NativeStackNavigationProp<RootStackParamList>;
export type AuthNavigationProp = NativeStackNavigationProp<AuthStackParamList>;
export type MainTabNavigationProp = BottomTabNavigationProp<MainTabParamList>;
export type DeviceStackNavigationProp = NativeStackNavigationProp<DeviceStackParamList>;
export type DrawerNavigationProp = DrawerNavigationProp<DrawerParamList>;

// Route Props
export type DeviceDetailsRouteProp = RouteProp<DeviceStackParamList, 'DeviceDetails'>;
