import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { enableScreens } from 'react-native-screens';
import AppNavigator from './src/navigation/AppNavigator';

enableScreens();

const AppTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#0a1a4a',
  },
};

export default function App() {
  return (
    <NavigationContainer theme={AppTheme}>
      <AppNavigator />
    </NavigationContainer>
  );
}
