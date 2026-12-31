import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const USERS_STORAGE_KEY = '@mathlens/users';
const SESSION_STORAGE_KEY = '@mathlens/session';

const AuthContext = createContext(null);

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function generateSalt() {
  const bytes = await Crypto.getRandomBytesAsync(16);
  return bytesToHex(bytes);
}

async function hashPassword(password, salt) {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`
  );
}

function sanitizeUser(user) {
  if (
    !user ||
    typeof user.id !== 'string' ||
    typeof user.name !== 'string' ||
    typeof user.email !== 'string'
  ) {
    return null;
  }
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  };
}

/**
 * Provides authentication state (user, isLoading, isAuthenticated) and
 * register, login, and logout actions backed by AsyncStorage with salted SHA-256 hashing.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const storedSession = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
        if (storedSession && isMounted) {
          const restoredUser = sanitizeUser(JSON.parse(storedSession));
          if (restoredUser) {
            setUser(restoredUser);
          } else {
            await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
          }
        }
      } catch {
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const readUsers = async () => {
    const raw = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    const users = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(users)) {
      throw new Error('Saved accounts are not in a readable format.');
    }
    return users;
  };

  const register = async ({ name, email, password }) => {
    const normalizedEmail =
      typeof email === 'string' ? email.trim().toLowerCase() : '';
    const trimmedName = typeof name === 'string' ? name.trim() : '';

    if (!trimmedName || !normalizedEmail || typeof password !== 'string' || !password) {
      throw new Error('Name, email, and password are required.');
    }

    const users = await readUsers();
    const existing = users.find((u) => u.email === normalizedEmail);
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const salt = await generateSalt();
    const passwordHash = await hashPassword(password, salt);

    const newUser = {
      id: `${Date.now()}-${salt.slice(0, 8)}`,
      name: trimmedName,
      email: normalizedEmail,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(
      USERS_STORAGE_KEY,
      JSON.stringify([...users, newUser])
    );

    const sessionUser = sanitizeUser(newUser);
    await AsyncStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(sessionUser)
    );
    setUser(sessionUser);

    return sessionUser;
  };

  const login = async ({ email, password }) => {
    const normalizedEmail =
      typeof email === 'string' ? email.trim().toLowerCase() : '';

    if (!normalizedEmail || typeof password !== 'string' || !password) {
      throw new Error('Email and password are required.');
    }

    const users = await readUsers();
    const foundUser = users.find((u) => u.email === normalizedEmail);
    if (!foundUser) {
      throw new Error('Invalid email or password.');
    }

    const candidateHash = await hashPassword(password, foundUser.salt);
    if (candidateHash !== foundUser.passwordHash) {
      throw new Error('Invalid email or password.');
    }

    const sessionUser = sanitizeUser(foundUser);
    await AsyncStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(sessionUser)
    );
    setUser(sessionUser);

    return sessionUser;
  };

  const logout = async () => {
    await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}

export default AuthContext;
