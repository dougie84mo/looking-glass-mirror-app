import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { useQuery, gql } from '@apollo/client';

const GET_DASHBOARD_DATA = gql`
  query GetDashboardData {
    devices {
      id
      status
    }
    employees {
      id
    }
  }
`;

export const DashboardScreen: React.FC = () => {
  const { data } = useQuery(GET_DASHBOARD_DATA, { pollInterval: 30000 });
  
  const devices = data?.devices || [];
  const onlineDevices = devices.filter((d: any) => d.status === 'online').length;
  const totalDevices = devices.length;
  const employees = data?.employees || [];
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          Dashboard
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Welcome back!
        </Text>
      </View>
      
      <View style={styles.grid}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.metric}>
              {onlineDevices}/{totalDevices}
            </Text>
            <Text variant="bodyMedium">Devices Online</Text>
          </Card.Content>
        </Card>
        
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.metric}>
              {employees.length}
            </Text>
            <Text variant="bodyMedium">Team Members</Text>
          </Card.Content>
        </Card>
      </View>
      
      <Card style={styles.fullCard}>
        <Card.Title title="Recent Activity" />
        <Card.Content>
          <Text variant="bodyMedium" style={styles.emptyText}>
            No recent activity
          </Text>
        </Card.Content>
      </Card>
      
      <Card style={styles.fullCard}>
        <Card.Title title="Quick Actions" />
        <Card.Content>
          <Text variant="bodyMedium">• Pair a new device</Text>
          <Text variant="bodyMedium">• Invite team member</Text>
          <Text variant="bodyMedium">• View device status</Text>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#757575',
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    padding: 16,
    gap: 16,
  },
  card: {
    flex: 1,
  },
  fullCard: {
    margin: 16,
    marginTop: 0,
  },
  metric: {
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 4,
  },
  emptyText: {
    color: '#9E9E9E',
    fontStyle: 'italic',
  },
});
