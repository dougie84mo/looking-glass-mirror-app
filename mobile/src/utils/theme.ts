import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';

// Light theme configuration
export const lightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#2196F3',
    secondary: '#FFC107',
    error: '#F44336',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    onSurface: '#000000',
  },
};

// Dark theme configuration
export const darkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#2196F3',
    secondary: '#FFC107',
    error: '#F44336',
    background: '#121212',
    surface: '#1E1E1E',
    onSurface: '#FFFFFF',
  },
};

// Default to light theme
export const theme = lightTheme;
