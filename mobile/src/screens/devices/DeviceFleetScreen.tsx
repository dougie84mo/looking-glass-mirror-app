import React, { useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { FAB, Searchbar, Chip, Card, Text, Badge } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DeviceStackParamList } from '../../navigation/types';
import { useQuery, gql } from '@apollo/client';
import { Device } from '../../types/models';
import { DEVICE_STATUS_COLORS } from '../../utils/constants';
import { useAuthStore } from '../../stores/authStore';
import { PermissionService, Permission } from '../../services/permissionService';
import { formatDistanceToNow } from 'date-fns';

type Props = {
  navigation: NativeStackNavigationProp<DeviceStackParamList, 'DeviceFleet'>;
};

const GET_DEVICES = gql`
  query GetDevices($locationId: ID, $status: DeviceStatus) {
    devices(locationId: $locationId, status: $status) {
      id
      deviceId
      name
      status
      firmwareVersion
      health {
        lastSeen
      }
      location {
        id
        name
      }
    }
  }
`;

export const DeviceFleetScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  
  const { data, loading, refetch } = useQuery(GET_DEVICES, {
    variables: {
      status: statusFilter,
    },
    pollInterval: 30000, // Poll every 30 seconds
  });
  
  const canPairDevice = PermissionService.hasPermission(user, Permission.PAIR_DEVICE);
  
  const devices: Device[] = data?.devices || [];
  
  // Filter devices by search query
  const filteredDevices = devices.filter((device) =>
    device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    device.deviceId.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const renderDevice = ({ item }: { item: Device }) => (
    <Card
      style={styles.card}
      onPress={() => navigation.navigate('DeviceDetails', { deviceId: item.id })}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitle}>
            <Text variant="titleMedium">{item.name}</Text>
            <Badge
              style={[
                styles.statusBadge,
                { backgroundColor: DEVICE_STATUS_COLORS[item.status] },
              ]}>
              {item.status.toUpperCase()}
            </Badge>
          </View>
          <Text variant="bodySmall" style={styles.deviceId}>
            {item.deviceId}
          </Text>
        </View>
        
        <View style={styles.cardDetails}>
          {item.location && (
            <Text variant="bodySmall" style={styles.detail}>
              📍 {item.location.name}
            </Text>
          )}
          <Text variant="bodySmall" style={styles.detail}>
            🔧 Firmware: v{item.firmwareVersion}
          </Text>
          <Text variant="bodySmall" style={styles.detail}>
            🕐 Last seen:{' '}
            {formatDistanceToNow(new Date(item.health.lastSeen), { addSuffix: true })}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
  
  return (
    <View style={styles.container}>
      <View style={styles.controls}>
        <Searchbar
          placeholder="Search devices..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
        />
        
        <View style={styles.filters}>
          <Chip
            selected={statusFilter === null}
            onPress={() => setStatusFilter(null)}
            style={styles.chip}>
            All
          </Chip>
          <Chip
            selected={statusFilter === 'online'}
            onPress={() => setStatusFilter('online')}
            style={styles.chip}>
            Online
          </Chip>
          <Chip
            selected={statusFilter === 'offline'}
            onPress={() => setStatusFilter('offline')}
            style={styles.chip}>
            Offline
          </Chip>
          <Chip
            selected={statusFilter === 'maintenance'}
            onPress={() => setStatusFilter('maintenance')}
            style={styles.chip}>
            Maintenance
          </Chip>
        </View>
      </View>
      
      <FlatList
        data={filteredDevices}
        renderItem={renderDevice}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refetch} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text variant="bodyLarge" style={styles.emptyText}>
              No devices found
            </Text>
            {canPairDevice && (
              <Text variant="bodyMedium" style={styles.emptySubtext}>
                Tap the + button to pair a new device
              </Text>
            )}
          </View>
        }
      />
      
      {canPairDevice && (
        <FAB
          icon="plus"
          style={styles.fab}
          onPress={() => navigation.navigate('PairDevice')}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  controls: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },
  searchBar: {
    marginBottom: 12,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    marginRight: 4,
  },
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    marginBottom: 8,
  },
  cardTitle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusBadge: {
    fontSize: 10,
  },
  deviceId: {
    color: '#757575',
  },
  cardDetails: {
    gap: 4,
  },
  detail: {
    color: '#757575',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 48,
  },
  emptyText: {
    marginBottom: 8,
    color: '#757575',
  },
  emptySubtext: {
    color: '#9E9E9E',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});
