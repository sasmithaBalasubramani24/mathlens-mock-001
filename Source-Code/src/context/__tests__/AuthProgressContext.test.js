import React, { useState } from 'react';
import { Button, Text, View } from 'react-native';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider, useAuth } from '../AuthContext';
import { ProgressProvider, useProgress } from '../ProgressContext';

jest.mock(
  '@react-native-async-storage/async-storage',
  () => require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  getRandomBytesAsync: jest.fn(async (length) => new Uint8Array(length).fill(1)),
  digestStringAsync: jest.fn(async (_algorithm, value) => `digest:${value}`),
}));

function ContextProbe() {
  const auth = useAuth();
  const progressContext = useProgress();
  const [error, setError] = useState('');

  const run = async (operation) => {
    setError('');
    try {
      await operation();
    } catch (caughtError) {
      setError(caughtError.message);
    }
  };

  return (
    <View>
      <Text testID="email">{auth.user?.email || 'signed-out'}</Text>
      <Text testID="attempts">{String(progressContext.progress.attempted)}</Text>
      <Text testID="progress-loading">
        {String(progressContext.isLoading)}
      </Text>
      <Text testID="auth-error">{error}</Text>
      <Button
        title="Register first user"
        onPress={() => run(() => auth.register({
          name: 'First User',
          email: 'first@example.com',
          password: 'password-one',
        }))}
      />
      <Button
        title="Login first user"
        onPress={() => run(() => auth.login({
          email: 'FIRST@example.com',
          password: 'password-one',
        }))}
      />
      <Button
        title="Register second user"
        onPress={() => run(() => auth.register({
          name: 'Second User',
          email: 'second@example.com',
          password: 'password-two',
        }))}
      />
      <Button
        title="Register malformed user"
        onPress={() => run(() => auth.register({
          name: {},
          email: 'invalid@example.com',
          password: 12,
        }))}
      />
      <Button title="Logout" onPress={() => run(auth.logout)} />
      <Button
        title="Record correct answer"
        onPress={() => run(() => progressContext.recordQuestionAttempt('algebra', true))}
      />
    </View>
  );
}

function renderContexts() {
  return render(
    <AuthProvider>
      <ProgressProvider>
        <ContextProbe />
      </ProgressProvider>
    </AuthProvider>
  );
}

describe('authentication and account progress', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('persists authentication and isolates progress between accounts', async () => {
    await renderContexts();
    await waitFor(() => {
      expect(screen.getByTestId('progress-loading').props.children).toBe('false');
    });

    await act(async () => {
      await fireEvent.press(screen.getByText('Register first user'));
    });
    await waitFor(() => {
      expect(screen.getByTestId('email').props.children).toBe('first@example.com');
    });
    await waitFor(() => {
      expect(screen.getByTestId('progress-loading').props.children).toBe('false');
    });

    await act(async () => {
      await fireEvent.press(screen.getByText('Record correct answer'));
    });
    await waitFor(() => {
      expect(screen.getByTestId('attempts').props.children).toBe('1');
    });

    await act(async () => {
      await fireEvent.press(screen.getByText('Logout'));
    });
    await waitFor(() => {
      expect(screen.getByTestId('email').props.children).toBe('signed-out');
    });

    await act(async () => {
      await fireEvent.press(screen.getByText('Register second user'));
    });
    await waitFor(() => {
      expect(screen.getByTestId('email').props.children).toBe('second@example.com');
    });
    await waitFor(() => {
      expect(screen.getByTestId('attempts').props.children).toBe('0');
    });

    await act(async () => {
      await fireEvent.press(screen.getByText('Logout'));
    });
    await waitFor(() => {
      expect(screen.getByTestId('email').props.children).toBe('signed-out');
    });
    await act(async () => {
      await fireEvent.press(screen.getByText('Login first user'));
    });
    await waitFor(() => {
      expect(screen.getByTestId('email').props.children).toBe('first@example.com');
      expect(screen.getByTestId('attempts').props.children).toBe('1');
    });
  });

  it('validates malformed registration input with a clear message', async () => {
    await renderContexts();
    await waitFor(() => {
      expect(screen.getByTestId('progress-loading').props.children).toBe('false');
    });

    await act(async () => {
      await fireEvent.press(screen.getByText('Register malformed user'));
    });
    await waitFor(() => {
      expect(screen.getByTestId('auth-error').props.children).toBe(
        'Name, email, and password are required.'
      );
    });
  });
});
