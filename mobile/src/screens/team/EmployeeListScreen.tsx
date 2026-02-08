import React from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { FAB, Card, Text, Chip } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TeamStackParamList } from '../../navigation/types';
import { useQuery, gql } from '@apollo/client';
import { ROLE_LABELS } from '../../utils/constants';
import { useAuthStore } from '../../stores/authStore';
import { PermissionService, Permission } from '../../services/permissionService';

type Props = {
  navigation: NativeStackNavigationProp<TeamStackParamList, 'EmployeeList'>;
};

const GET_EMPLOYEES = gql`
  query GetEmployees {
    employees {
      id
      name
      email
      role
      locationIds
    }
  }
`;

export const EmployeeListScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuthStore();
  const { data, loading } = useQuery(GET_EMPLOYEES);
  const canInvite = PermissionService.hasPermission(user, Permission.INVITE_EMPLOYEE);
  
  const employees = data?.employees || [];
  
  const renderEmployee = ({ item }: { item: any }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitle}>
            <Text variant="titleMedium">{item.name}</Text>
            <Chip>{ROLE_LABELS[item.role as keyof typeof ROLE_LABELS]}</Chip>
          </View>
          <Text variant="bodySmall" style={styles.email}>
            {item.email}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
  
  return (
    <View style={styles.container}>
      <FlatList
        data={employees}
        renderItem={renderEmployee}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text variant="bodyLarge">No team members yet</Text>
          </View>
        }
      />
      
      {canInvite && (
        <FAB
          icon="plus"
          style={styles.fab}
          onPress={() => navigation.navigate('InviteEmployee')}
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
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    gap: 4,
  },
  cardTitle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  email: {
    color: '#757575',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 48,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});
