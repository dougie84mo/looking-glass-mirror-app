import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { List, Divider } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export const BusinessSettingsScreen: React.FC = () => {
  return (
    <ScrollView style={styles.container}>
      <List.Section>
        <List.Subheader>Business</List.Subheader>
        <List.Item
          title="Business Profile"
          description="Name, type, logo"
          left={(props) => <List.Icon {...props} icon="domain" />}
          onPress={() => {}}
        />
        <List.Item
          title="Locations"
          description="Manage locations"
          left={(props) => <List.Icon {...props} icon="map-marker" />}
          onPress={() => {}}
        />
      </List.Section>
      
      <Divider />
      
      <List.Section>
        <List.Subheader>Services</List.Subheader>
        <List.Item
          title="Services & Pricing"
          description="Manage service catalog"
          left={(props) => <List.Icon {...props} icon="scissors-cutting" />}
          onPress={() => {}}
        />
        <List.Item
          title="Tips & Taxes"
          description="Configure tip presets and tax rates"
          left={(props) => <List.Icon {...props} icon="cash" />}
          onPress={() => {}}
        />
      </List.Section>
      
      <Divider />
      
      <List.Section>
        <List.Subheader>Portfolio</List.Subheader>
        <List.Item
          title="Portfolio Policies"
          description="Consent templates and retention"
          left={(props) => <List.Icon {...props} icon="image-multiple" />}
          onPress={() => {}}
        />
      </List.Section>
      
      <Divider />
      
      <List.Section>
        <List.Subheader>App</List.Subheader>
        <List.Item
          title="Notifications"
          description="Manage notification preferences"
          left={(props) => <List.Icon {...props} icon="bell" />}
          onPress={() => {}}
        />
        <List.Item
          title="About"
          description="Version 0.1.0"
          left={(props) => <List.Icon {...props} icon="information" />}
          onPress={() => {}}
        />
      </List.Section>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});
