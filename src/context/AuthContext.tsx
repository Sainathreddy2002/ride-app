import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import { env, missingSecrets } from '../lib/env';
import { supabase, supabaseConfigured } from '../lib/supabase';

WebBrowser.maybeCompleteAuthSession();

const SCAFFOLD_USER = {
  id: 'scaffold-local-user',
  email: 'scaffold@ride.local',
  app_metadata: {},
  user_metadata: { name: 'Scaffold Rider' },
  aud: 'authenticated',
  created_at: new Date().toISOString(),
} as User;

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  configured: boolean;
  missing: string[];
  scaffoldMode: boolean;
  signInWithGoogle: () => Promise<void>;
  continueScaffold: () => void;
  signOut: () => Promise<void>;
  lastError: string | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [scaffoldUser, setScaffoldUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastError, setLastError] = useState<string | null>(null);
  const missing = missingSecrets();
  const configured = supabaseConfigured && missing.length === 0;

  const redirectUri = makeRedirectUri({ scheme: 'rideapp' });

  const [request, , promptAsync] = Google.useAuthRequest({
    webClientId: env.googleWebClientId || undefined,
    iosClientId: env.googleIosClientId || undefined,
    androidClientId: env.googleAndroidClientId || undefined,
    redirectUri,
  });

  useEffect(() => {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (next) setScaffoldUser(null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setLastError(null);
    if (!configured) {
      setLastError(
        `Add secrets first: ${missing.join(', ') || 'Supabase + Google client IDs'}`,
      );
      return;
    }
    if (!request) {
      setLastError('Google auth request is not ready yet.');
      return;
    }
    const result = await promptAsync();
    if (result.type !== 'success' || !result.authentication?.idToken) {
      if (result.type !== 'dismiss' && result.type !== 'cancel') {
        setLastError('Google sign-in did not complete.');
      }
      return;
    }
    const { error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: result.authentication.idToken,
    });
    if (error) setLastError(error.message);
  }, [configured, missing, promptAsync, request]);

  const continueScaffold = useCallback(() => {
    setLastError(null);
    setScaffoldUser(SCAFFOLD_USER);
  }, []);

  const signOut = useCallback(async () => {
    setLastError(null);
    setScaffoldUser(null);
    if (supabaseConfigured) await supabase.auth.signOut();
  }, []);

  const user = session?.user ?? scaffoldUser;

  const value = useMemo(
    () => ({
      session,
      user,
      loading,
      configured,
      missing,
      scaffoldMode: Boolean(scaffoldUser) && !session,
      signInWithGoogle,
      continueScaffold,
      signOut,
      lastError,
    }),
    [
      session,
      user,
      loading,
      configured,
      missing,
      scaffoldUser,
      signInWithGoogle,
      continueScaffold,
      signOut,
      lastError,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
