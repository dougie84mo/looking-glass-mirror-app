import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Button, Divider } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DeviceStackParamList, DeviceDetailsRouteProp } from '../../navigation/types';
import { useQuery, gql } from '@apollo/client';
import { useRoute } from '@react-navigation/native';
import { DEVICE_STATUS_COLORS } from '../../utils/constants';

type Props = {
  navigation: NativeStackNavigationProp<DeviceStackParamList, 'DeviceDetails'>;
};

const GET_DEVICE = gql`
  query GetDevice($id: ID!) {
    device(id: $id) {
      id
      deviceId
      name
      status
      firmwareVersion
      health {
        cpuUsage
        memoryUsage
        storageUsage
        uptime
        lastSeen
      }
      capabilities {
        camera
        touchscreen
        nfc
      }
      location {
        name
      }
    }
  }
`;

export const DeviceDetailsScreen: React.FC<Props> = ({ navigation }) => {
  const route = useRoute<DeviceDetailsRouteProp>();
  const { data, loading } = useQuery(GET_DEVICE, {
    variables: { id: route.params.deviceId },
    pollInterval: 10000,
  });
  
  const device = data?.device;
  
  if (loading || !device) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Title title={device.name} subtitle={device.deviceId} />
        <Card.Content>
          <View style={[styles.statusBadge, { backgroundColor: DEVICE_STATUS_COLORS[device.status] }]}>
            <Text variant="bodyMedium" style={styles.statusText}>
              {device.status.toUpperCase()}
            </Text>
          </View>
          
          <Divider style={styles.divider} />
          
          <Text variant="titleMedium" style={styles.sectionTitle}>Device Info</Text>
          <Text variant="bodyMedium">Location: {device.location?.name || 'None'}</Text>
          <Text variant="bodyMedium">Firmware: v{device.firmwareVersion}</Text>
          
          <Divider style={styles.divider} />
          
          <Text variant="titleMedium" style={styles.sectionTitle}>Health Metrics</Text>
          <Text variant="bodyMedium">CPU Usage: {device.health.cpuUsage.toFixed(1)}%</Text>
          <Text variant="bodyMedium">Memory Usage: {device.health.memoryUsage.toFixed(1)}%</Text>
          <Text variant="bodyMedium">Storage Usage: {device.health.storageUsage.toFixed(1)}%</Text>
          <Text variant="bodyMedium">Uptime: {Math.floor(device.health.uptime / 3600)}h</Text>
          
          <Divider style={styles.divider} />
          
          <Text variant="titleMedium" style={styles.sectionTitle}>Capabilities</Text>
          <Text variant="bodyMedium">Camera: {device.capabilities.camera ? '✓' : '✗'}</Text>
          <Text variant="bodyMedium">Touchscreen: {device.capabilities.touchscreen ? '✓' : '✗'}</Text>
          <Text variant="bodyMedium">NFC: {device.capabilities.nfc ? '✓' : '✗'}</Text>
        </Card.Content>
      </Card>
      
      <Card style={styles.card}>
        <Card.Title title="Remote Commands" />
        <Card.Content>
          <Button mode="contained" style={styles.button}>
            Restart Kiosk App
          </Button>
          <Button mode="contained" style={styles.button}>
            Reboot Device
          </Button>
          <Button mode="outlined" style={styles.button}>
            Run Self-Test
          </Button>
          <Button mode="outlined" style={styles.button}>
            Enter Maintenance Mode
          </Button>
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
  statusBadge: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  statusText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  sectionTitle: {
    marginTop: 8,
    marginBottom: 8,
    fontWeight: 'bold',
  },
  divider: {
    marginVertical: 16,
  },
  button: {
    marginBottom: 12,
  },
});
