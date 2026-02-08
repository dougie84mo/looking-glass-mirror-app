import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, Linking } from 'react-native';
import { Text, Button, ActivityIndicator } from 'react-native-paper';
import { Camera, useCameraDevices, useCodeScanner } from 'react-native-vision-camera';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DeviceStackParamList } from '../../navigation/types';
import { QRService } from '../../services/qrService';
import { useMutation, gql, useQuery } from '@apollo/client';
import { useTenantStore } from '../../stores/tenantStore';
import { ERROR_CODES } from '../../utils/constants';
import { ErrorHandler } from '../../utils/errorHandler';

type Props = {
  navigation: NativeStackNavigationProp<DeviceStackParamList, 'PairDevice'>;
};

const CLAIM_DEVICE = gql`
  mutation ClaimDevice($input: ClaimDeviceInput!) {
    claimDevice(input: $input) {
      success
      device {
        id
        deviceId
        name
        status
        location {
          id
          name
        }
      }
      errors {
        code
        message
      }
    }
  }
`;

const GET_LOCATIONS = gql`
  query GetLocations {
    locations {
      id
      name
    }
  }
`;

export const PairDeviceScreen: React.FC<Props> = ({ navigation }) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [claimDevice, { loading }] = useMutation(CLAIM_DEVICE);
  const { data: locationsData } = useQuery(GET_LOCATIONS);
  const { locations } = useTenantStore();
  const devices = useCameraDevices();
  const device = devices.back;
  
  // Request camera permission
  useEffect(() => {
    (async () => {
      const status = await Camera.requestCameraPermission();
      setHasPermission(status === 'authorized');
      
      if (status === 'denied') {
        Alert.alert(
          'Camera Permission',
          'Please enable camera access to scan QR codes.',
          [{ text: 'Open Settings', onPress: () => Linking.openSettings() }]
        );
      }
    })();
  }, []);
  
  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: (codes) => {
      if (!isScanning || codes.length === 0) return;
      
      setIsScanning(false);
      handleQRScanned(codes[0].value || '');
    },
  });
  
  const handleQRScanned = async (qrData: string) => {
    try {
      // Decode QR data
      const deviceData = QRService.decodeQR(qrData);
      
      if (!deviceData) {
        Alert.alert('Invalid QR Code', 'This QR code is not valid or has expired.');
        setIsScanning(true);
        return;
      }
      
      // Use first location if available (in real app, let user select)
      const locationId = locationsData?.locations[0]?.id || locations[0]?.id;
      
      if (!locationId) {
        Alert.alert('Error', 'Please create a location first.');
        navigation.goBack();
        return;
      }
      
      // Claim device
      const { data } = await claimDevice({
        variables: {
          input: {
            deviceId: deviceData.deviceId,
            provisioningToken: deviceData.provisioningToken,
            locationId,
            deviceName: `Smart Mirror ${deviceData.deviceId.slice(-6)}`,
          },
        },
      });
      
      if (data?.claimDevice.success) {
        Alert.alert(
          'Device Paired!',
          `${data.claimDevice.device.name} has been successfully paired.`,
          [
            {
              text: 'View Device',
              onPress: () =>
                navigation.replace('DeviceDetails', {
                  deviceId: data.claimDevice.device.id,
                }),
            },
          ]
        );
      } else {
        const error = data?.claimDevice.errors[0];
        const message = error ? ErrorHandler.getErrorMessage(error.code) : 'Failed to pair device';
        
        if (error?.code === ERROR_CODES.DEVICE_LIMIT_REACHED) {
          Alert.alert('Device Limit Reached', message, [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        } else {
          Alert.alert('Pairing Failed', message, [
            { text: 'Try Again', onPress: () => setIsScanning(true) },
          ]);
        }
      }
    } catch (error) {
      console.error('QR scan error:', error);
      Alert.alert('Error', 'Failed to process QR code.', [
        { text: 'Try Again', onPress: () => setIsScanning(true) },
      ]);
    }
  };
  
  if (!hasPermission) {
    return (
      <View style={styles.container}>
        <Text>Camera permission required</Text>
      </View>
    );
  }
  
  if (!device) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isScanning && !loading}
        codeScanner={codeScanner}
      />
      
      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text variant="headlineSmall" style={styles.headerText}>
            Scan Device QR Code
          </Text>
          <Text variant="bodyMedium" style={styles.subheaderText}>
            Point camera at the QR code displayed on the Smart Mirror
          </Text>
        </View>
        
        <View style={styles.scanFrame} />
        
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text variant="bodyLarge" style={styles.loadingText}>
              Pairing device...
            </Text>
          </View>
        )}
        
        <View style={styles.footer}>
          <Button
            mode="text"
            onPress={() => navigation.goBack()}
            textColor="#FFFFFF">
            Cancel
          </Button>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  headerText: {
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subheaderText: {
    color: '#FFFFFF',
    textAlign: 'center',
    opacity: 0.8,
  },
  scanFrame: {
    flex: 1,
    marginHorizontal: 48,
    marginVertical: 96,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    borderRadius: 12,
  },
  loadingContainer: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    alignItems: 'center',
    marginTop: -40,
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 16,
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
});
