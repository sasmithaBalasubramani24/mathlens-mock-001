import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { ProgressProvider } from './src/context/ProgressContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <ProgressProvider>
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      </ProgressProvider>
    </SafeAreaProvider>
  );
}
