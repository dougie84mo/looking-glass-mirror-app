import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { useAuthStore } from '../../stores/authStore';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Splash'>;
};

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const { isAuthenticated, isLoading } = useAuthStore();
  
  useEffect(() => {
    if (!isLoading) {
      // Navigate based on auth status
      if (isAuthenticated) {
        // Will be handled by RootNavigator
      } else {
        navigation.replace('Login');
      }
    }
  }, [isAuthenticated, isLoading, navigation]);
  
  return (
    <View style={styles.container}>
      <Text variant="headlineLarge" style={styles.title}>
        Smart Mirror Fleet
      </Text>
      <ActivityIndicator size="large" style={styles.loader} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#2196F3',
  },
  title: {
    color: '#FFFFFF',
    marginBottom: 32,
    fontWeight: 'bold',
  },
  loader: {
    marginTop: 16,
  },
});
