import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, TextInput, Button, SegmentedButtons } from 'react-native-paper';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { inviteEmployeeSchema } from '../../utils/validators';
import { useMutation, gql } from '@apollo/client';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TeamStackParamList } from '../../navigation/types';

type Props = {
  navigation: NativeStackNavigationProp<TeamStackParamList, 'InviteEmployee'>;
};

const INVITE_EMPLOYEE = gql`
  mutation InviteEmployee($input: InviteEmployeeInput!) {
    inviteEmployee(input: $input) {
      success
      user {
        id
        name
        email
      }
      errors {
        code
        message
      }
    }
  }
`;

export const InviteEmployeeScreen: React.FC<Props> = ({ navigation }) => {
  const [inviteEmployee, { loading }] = useMutation(INVITE_EMPLOYEE);
  
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(inviteEmployeeSchema),
    defaultValues: {
      email: '',
      name: '',
      role: 'staff' as const,
    },
  });
  
  const onSubmit = async (data: any) => {
    try {
      const { data: result } = await inviteEmployee({
        variables: { input: data },
      });
      
      if (result.inviteEmployee.success) {
        navigation.goBack();
      }
    } catch (error) {
      console.error('Invite error:', error);
    }
  };
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text variant="bodyLarge" style={styles.description}>
          Send an invitation to a new team member
        </Text>
        
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <TextInput
              label="Full Name"
              value={field.value}
              onChangeText={field.onChange}
              error={!!fieldState.error}
              style={styles.input}
            />
          )}
        />
        
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <TextInput
              label="Email Address"
              value={field.value}
              onChangeText={field.onChange}
              keyboardType="email-address"
              autoCapitalize="none"
              error={!!fieldState.error}
              style={styles.input}
            />
          )}
        />
        
        <Text variant="titleSmall" style={styles.label}>
          Role
        </Text>
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <SegmentedButtons
              value={field.value}
              onValueChange={field.onChange}
              buttons={[
                { value: 'staff', label: 'Staff' },
                { value: 'manager', label: 'Manager' },
                { value: 'owner', label: 'Owner' },
              ]}
              style={styles.segmented}
            />
          )}
        />
        
        <Button
          mode="contained"
          onPress={handleSubmit(onSubmit)}
          loading={loading}
          style={styles.button}>
          Send Invitation
        </Button>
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
  description: {
    marginBottom: 24,
    color: '#757575',
  },
  input: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    color: '#757575',
  },
  segmented: {
    marginBottom: 24,
  },
  button: {
    marginTop: 16,
  },
});
