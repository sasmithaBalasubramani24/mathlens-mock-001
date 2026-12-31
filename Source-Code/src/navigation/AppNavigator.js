import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { Loading } from '../components';
import {
  WelcomeScreen,
  LoginScreen,
  RegisterScreen,
  DashboardScreen,
  ScanProblemScreen,
  ImagePreviewScreen,
  ProblemCreationScreen,
  SolutionScreen,
  PracticeScreen,
  WeaknessReportScreen,
  HistoryScreen,
} from '../screens';

const Stack = createNativeStackNavigator();

/**
 * Root stack navigator switching between auth screens and Dashboard based on session state.
 */
export default function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();
  const { isLoading: isProgressLoading } = useProgress();

  if (isLoading || isProgressLoading) {
    return <Loading fullScreen message="Restoring your session..." />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {isAuthenticated ? (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} />
            <Stack.Screen name="ScanProblem" component={ScanProblemScreen} />
            <Stack.Screen name="ImagePreview" component={ImagePreviewScreen} />
            <Stack.Screen
              name="ProblemCreation"
              component={ProblemCreationScreen}
            />
            <Stack.Screen name="Solution" component={SolutionScreen} />
            <Stack.Screen name="PracticeMaths" component={PracticeScreen} />
            <Stack.Screen
              name="WeaknessReport"
              component={WeaknessReportScreen}
            />
            <Stack.Screen name="LearningHistory" component={HistoryScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
