import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, Text, ActivityIndicator } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { login } from '../../services/authService';
import { useAuthStore } from '../../stores/authStore';
import { useLazyQuery } from '@apollo/client';
import { gql } from '@apollo/client';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Login'>;
};

const GET_VIEWER = gql`
  query GetViewer {
    viewer {
      id
      tenantId
      email
      name
      role
      locationIds
    }
  }
`;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [loading, setLoading] = useState(false);
  const { setUser, setAuthenticated } = useAuthStore();
  const [getViewer] = useLazyQuery(GET_VIEWER);
  
  const handleLogin = async () => {
    setLoading(true);
    
    try {
      // Perform OIDC login
      const tokens = await login();
      
      // Fetch user data from backend
      const { data, error } = await getViewer();
      
      if (error) {
        throw new Error('Failed to fetch user data');
      }
      
      if (data?.viewer) {
        setUser(data.viewer);
        setAuthenticated(true);
        
        // Check if user needs onboarding (new tenant)
        // For now, assume all users are onboarded
      } else {
        throw new Error('User not found');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      Alert.alert('Login Failed', error.message || 'An error occurred during login');
      setLoading(false);
    }
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text variant="headlineLarge" style={styles.title}>
          Smart Mirror Fleet
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Manage your smart mirror devices
        </Text>
        
        <Button
          mode="contained"
          onPress={handleLogin}
          style={styles.loginButton}
          disabled={loading}
          loading={loading}>
          Sign In with Auth0
        </Button>
        
        <Text variant="bodySmall" style={styles.footer}>
          Powered by Smart Mirror Technologies
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2196F3',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    color: '#FFFFFF',
    marginBottom: 8,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    color: '#FFFFFF',
    marginBottom: 48,
    textAlign: 'center',
    opacity: 0.9,
  },
  loginButton: {
    minWidth: 200,
    marginBottom: 32,
  },
  footer: {
    color: '#FFFFFF',
    opacity: 0.7,
    textAlign: 'center',
  },
});
