import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'react-native';
import { useAuthStore } from './store/authStore';
import AuthNavigator from './navigation/AuthNavigator';
import AppNavigator from './navigation/AppNavigator';
import { colors } from './theme/colors';
import { useSmsIngestion } from './hooks/useSmsIngestion';

const App: React.FC = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Initialize SMS ingestion pipeline (Android only, no-op on iOS)
  useSmsIngestion();

  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor={colors.backgroundPrimary} />
      {isAuthenticated ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

export default App;
