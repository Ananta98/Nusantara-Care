import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { fetchCurrentUser, logoutAccount } from '../services/auth.api';
import type { AuthState, AuthUser } from '../types/auth.types';

export interface AuthContextValue {
  readonly authState: AuthState;
  readonly refreshSession: () => Promise<void>;
  readonly setAuthenticatedUser: (authenticatedUser: AuthUser) => void;
  readonly clearAuthenticatedUser: () => void;
  readonly signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  readonly children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps): ReactNode {
  const [authState, setAuthState] = useState<AuthState>({ kind: 'loading' });

  const refreshSession = useCallback(async (): Promise<void> => {
    try {
      const authenticatedUser = await fetchCurrentUser();
      setAuthState({ kind: 'authenticated', user: authenticatedUser });
    } catch {
      setAuthState({ kind: 'unauthenticated' });
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    async function loadInitialSession(): Promise<void> {
      try {
        const authenticatedUser = await fetchCurrentUser();
        if (isActive) {
          setAuthState({ kind: 'authenticated', user: authenticatedUser });
        }
      } catch {
        if (isActive) {
          setAuthState({ kind: 'unauthenticated' });
        }
      }
    }

    void loadInitialSession();

    return () => {
      isActive = false;
    };
  }, []);

  const setAuthenticatedUser = useCallback((authenticatedUser: AuthUser): void => {
    setAuthState({ kind: 'authenticated', user: authenticatedUser });
  }, []);

  const clearAuthenticatedUser = useCallback((): void => {
    setAuthState({ kind: 'unauthenticated' });
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    try {
      await logoutAccount();
    } finally {
      setAuthState({ kind: 'unauthenticated' });
    }
  }, []);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      authState,
      refreshSession,
      setAuthenticatedUser,
      clearAuthenticatedUser,
      signOut,
    }),
    [authState, refreshSession, setAuthenticatedUser, clearAuthenticatedUser, signOut],
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}
