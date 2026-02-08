import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, Button, Divider } from 'react-native-paper';
import { useQuery, gql } from '@apollo/client';

const GET_SUBSCRIPTION = gql`
  query GetSubscription {
    subscription {
      plan
      status
      deviceLimit
      currentPeriodEnd
    }
    tenant {
      deviceLimit
    }
  }
`;

export const SubscriptionScreen: React.FC = () => {
  const { data } = useQuery(GET_SUBSCRIPTION);
  
  const subscription = data?.subscription;
  const tenant = data?.tenant;
  
  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title="Current Plan" />
        <Card.Content>
          <Text variant="headlineMedium" style={styles.planName}>
            {subscription?.plan?.toUpperCase() || 'STARTER'}
          </Text>
          <Text variant="bodyMedium" style={styles.status}>
            Status: {subscription?.status || 'Active'}
          </Text>
          
          <Divider style={styles.divider} />
          
          <Text variant="titleSmall" style={styles.label}>
            Device Limit
          </Text>
          <Text variant="bodyLarge" style={styles.value}>
            {tenant?.deviceLimit || 1} devices
          </Text>
          
          <Button mode="contained" style={styles.button}>
            Upgrade Plan
          </Button>
        </Card.Content>
      </Card>
      
      <Card style={styles.card}>
        <Card.Title title="Payment History" />
        <Card.Content>
          <Text variant="bodyMedium" style={styles.emptyText}>
            No payment history available
          </Text>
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
  card: {
    margin: 16,
  },
  planName: {
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 8,
  },
  status: {
    color: '#4CAF50',
  },
  divider: {
    marginVertical: 16,
  },
  label: {
    color: '#757575',
    marginBottom: 4,
  },
  value: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
  emptyText: {
    color: '#9E9E9E',
    fontStyle: 'italic',
  },
});
