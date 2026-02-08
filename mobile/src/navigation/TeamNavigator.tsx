import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TeamStackParamList } from './types';
import { EmployeeListScreen } from '../screens/team/EmployeeListScreen';
import { InviteEmployeeScreen } from '../screens/team/InviteEmployeeScreen';

const Stack = createNativeStackNavigator<TeamStackParamList>();

export const TeamNavigator: React.FC = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="EmployeeList"
        component={EmployeeListScreen}
        options={{ title: 'Team Members' }}
      />
      <Stack.Screen
        name="InviteEmployee"
        component={InviteEmployeeScreen}
        options={{ title: 'Invite Employee' }}
      />
    </Stack.Navigator>
  );
};
