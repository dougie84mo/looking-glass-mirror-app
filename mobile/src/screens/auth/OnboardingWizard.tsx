import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, TextInput, Button, SegmentedButtons } from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { businessProfileSchema, locationSchema } from '../../utils/validators';
import { useMutation, gql } from '@apollo/client';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Onboarding'>;
};

const CREATE_TENANT = gql`
  mutation CreateTenant($input: CreateTenantInput!) {
    createTenant(input: $input) {
      success
      tenant {
        id
        businessName
      }
      errors {
        code
        message
      }
    }
  }
`;

const CREATE_LOCATION = gql`
  mutation CreateLocation($input: CreateLocationInput!) {
    createLocation(input: $input) {
      success
      location {
        id
        name
      }
      errors {
        code
        message
      }
    }
  }
`;

export const OnboardingWizard: React.FC<Props> = ({ navigation }) => {
  const [step, setStep] = useState<'business' | 'location'>('business');
  const [createTenant, { loading: tenantLoading }] = useMutation(CREATE_TENANT);
  const [createLocation, { loading: locationLoading }] = useMutation(CREATE_LOCATION);
  
  const businessForm = useForm({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: {
      businessName: '',
      businessType: 'barber' as const,
      logoUrl: '',
    },
  });
  
  const locationForm = useForm({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      name: '',
      street: '',
      city: '',
      state: '',
      zip: '',
      phoneNumber: '',
      timezone: 'America/New_York',
    },
  });
  
  const handleBusinessSubmit = async (data: any) => {
    try {
      const { data: result } = await createTenant({
        variables: {
          input: {
            businessName: data.businessName,
            businessType: data.businessType,
            logoUrl: data.logoUrl || null,
          },
        },
      });
      
      if (result.createTenant.success) {
        setStep('location');
      }
    } catch (error) {
      console.error('Create tenant error:', error);
    }
  };
  
  const handleLocationSubmit = async (data: any) => {
    try {
      const { data: result } = await createLocation({
        variables: {
          input: data,
        },
      });
      
      if (result.createLocation.success) {
        // Onboarding complete - navigate will happen automatically via auth state
      }
    } catch (error) {
      console.error('Create location error:', error);
    }
  };
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text variant="headlineMedium" style={styles.title}>
          {step === 'business' ? 'Business Profile' : 'First Location'}
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          {step === 'business'
            ? 'Tell us about your business'
            : 'Add your first location'}
        </Text>
        
        {step === 'business' ? (
          <View style={styles.form}>
            <Controller
              control={businessForm.control}
              name="businessName"
              render={({ field, fieldState }) => (
                <TextInput
                  label="Business Name"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={!!fieldState.error}
                  style={styles.input}
                />
              )}
            />
            
            <Controller
              control={businessForm.control}
              name="businessType"
              render={({ field }) => (
                <SegmentedButtons
                  value={field.value}
                  onValueChange={field.onChange}
                  buttons={[
                    { value: 'barber', label: 'Barber' },
                    { value: 'salon', label: 'Salon' },
                    { value: 'spa', label: 'Spa' },
                  ]}
                  style={styles.segmented}
                />
              )}
            />
            
            <Button
              mode="contained"
              onPress={businessForm.handleSubmit(handleBusinessSubmit)}
              loading={tenantLoading}
              style={styles.button}>
              Continue
            </Button>
          </View>
        ) : (
          <View style={styles.form}>
            <Controller
              control={locationForm.control}
              name="name"
              render={({ field, fieldState }) => (
                <TextInput
                  label="Location Name"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={!!fieldState.error}
                  style={styles.input}
                />
              )}
            />
            
            <Controller
              control={locationForm.control}
              name="street"
              render={({ field }) => (
                <TextInput
                  label="Street Address"
                  value={field.value}
                  onChangeText={field.onChange}
                  style={styles.input}
                />
              )}
            />
            
            <View style={styles.row}>
              <Controller
                control={locationForm.control}
                name="city"
                render={({ field }) => (
                  <TextInput
                    label="City"
                    value={field.value}
                    onChangeText={field.onChange}
                    style={[styles.input, styles.flexInput]}
                  />
                )}
              />
              
              <Controller
                control={locationForm.control}
                name="state"
                render={({ field }) => (
                  <TextInput
                    label="State"
                    value={field.value}
                    onChangeText={field.onChange}
                    maxLength={2}
                    style={[styles.input, styles.stateInput]}
                  />
                )}
              />
            </View>
            
            <Controller
              control={locationForm.control}
              name="zip"
              render={({ field }) => (
                <TextInput
                  label="ZIP Code"
                  value={field.value}
                  onChangeText={field.onChange}
                  keyboardType="numeric"
                  style={styles.input}
                />
              )}
            />
            
            <Controller
              control={locationForm.control}
              name="phoneNumber"
              render={({ field }) => (
                <TextInput
                  label="Phone Number"
                  value={field.value}
                  onChangeText={field.onChange}
                  keyboardType="phone-pad"
                  style={styles.input}
                />
              )}
            />
            
            <Button
              mode="contained"
              onPress={locationForm.handleSubmit(handleLocationSubmit)}
              loading={locationLoading}
              style={styles.button}>
              Complete Setup
            </Button>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 24,
  },
  title: {
    marginBottom: 8,
    fontWeight: 'bold',
  },
  subtitle: {
    marginBottom: 24,
    color: '#757575',
  },
  form: {
    marginTop: 16,
  },
  input: {
    marginBottom: 16,
  },
  segmented: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  flexInput: {
    flex: 1,
  },
  stateInput: {
    width: 80,
  },
  button: {
    marginTop: 16,
  },
});
