import * as SecureStore from 'expo-secure-store';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import {
    loginUser,
    normalizeAuthSession,
    registerUser,
    type AuthSession,
    type LoginInput,
    type RegisterInput,
} from '@/services/auth-api';

const AUTH_SESSION_KEY = 'auth.session';

type AuthState = {
  session: AuthSession | null;
  isHydrating: boolean;
  isSubmitting: boolean;
  signIn: (input: LoginInput) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

async function persistSession(session: AuthSession | null) {
  if (!session) {
    await SecureStore.deleteItemAsync(AUTH_SESSION_KEY);
    return;
  }

  await SecureStore.setItemAsync(AUTH_SESSION_KEY, JSON.stringify(session));
}

async function readStoredSession(): Promise<AuthSession | null> {
  const stored = await SecureStore.getItemAsync(AUTH_SESSION_KEY);

  if (!stored) {
    return null;
  }

  try {
    return normalizeAuthSession(JSON.parse(stored) as unknown);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isHydrating, setIsHydrating] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      try {
        const storedSession = await readStoredSession();

        if (active) {
          setSession(storedSession);
        }
      } catch {
        if (active) {
          setSession(null);
        }
      } finally {
        if (active) {
          setIsHydrating(false);
        }
      }
    };

    hydrate();

    return () => {
      active = false;
    };
  }, []);

  const commitSession = useCallback(async (nextSession: AuthSession | null) => {
    setSession(nextSession);
    await persistSession(nextSession);
  }, []);

  const signIn = useCallback(
    async (input: LoginInput) => {
      setIsSubmitting(true);
      try {
        await commitSession(await loginUser(input));
      } finally {
        setIsSubmitting(false);
      }
    },
    [commitSession]
  );

  const signUp = useCallback(
    async (input: RegisterInput) => {
      setIsSubmitting(true);
      try {
        await registerUser(input);
        const loginSession = await loginUser({
          email: input.email,
          password: input.password,
        });

        await commitSession({
          ...loginSession,
          user: {
            ...loginSession.user,
            storeName: input.storeName.trim(),
            contactNumber: input.contactNumber.trim(),
            storeAddress: input.storeAddress.trim(),
          },
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [commitSession]
  );

  const signOut = useCallback(async () => {
    setIsSubmitting(true);
    try {
      await persistSession(null);
      setSession(null);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      session,
      isHydrating,
      isSubmitting,
      signIn,
      signUp,
      signOut,
    }),
    [session, isHydrating, isSubmitting, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}