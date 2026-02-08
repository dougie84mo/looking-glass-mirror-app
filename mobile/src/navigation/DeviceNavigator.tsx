import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DeviceStackParamList } from './types';
import { DeviceFleetScreen } from '../screens/devices/DeviceFleetScreen';
import { DeviceDetailsScreen } from '../screens/devices/DeviceDetailsScreen';
import { PairDeviceScreen } from '../screens/devices/PairDeviceScreen';

const Stack = createNativeStackNavigator<DeviceStackParamList>();

export const DeviceNavigator: React.FC = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="DeviceFleet"
        component={DeviceFleetScreen}
        options={{ title: 'Device Fleet' }}
      />
      <Stack.Screen
        name="DeviceDetails"
        component={DeviceDetailsScreen}
        options={{ title: 'Device Details' }}
      />
      <Stack.Screen
        name="PairDevice"
        component={PairDeviceScreen}
        options={{ title: 'Pair New Device' }}
      />
    </Stack.Navigator>
  );
};
