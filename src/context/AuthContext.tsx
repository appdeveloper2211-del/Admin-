import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { AUTHORIZED_SUPER_ADMIN_EMAIL } from '../data/defaults';
import {
  getFirebaseConfigStatus,
  getFreshIdToken,
  signInWithEmail,
  signInWithGoogle,
  signOutFirebase,
  subscribeToAuth,
  type FirebaseClientConfigStatus,
} from '../services/firebaseClient';
import {
  getBackendBaseUrl,
  sunopartyApi,
  type AdminMeResponse,
  type HealthResponse,
} from '../services/sunopartyApi';

export type AuthGateStatus =
  | 'firebase-unconfigured'
  | 'signed-out'
  | 'verifying'
  | 'authorized'
  | 'unauthorized'
  | 'error';

interface AuthContextValue {
  backendUrl: string;
  authorizedEmail: string;

  firebaseConfig: FirebaseClientConfigStatus;
  firebaseUser: User | null;
  idToken: string | null;
  refreshToken: (force?: boolean) => Promise<string | null>;

  authStatus: AuthGateStatus;
  authError: string | null;
  adminMe: AdminMeResponse | null;
  verifyOwnerAccess: (tokenOverride?: string | null, emailOverride?: string | null) => Promise<boolean>;

  health: HealthResponse | null;
  healthLoading: boolean;
  healthError: string | null;
  healthCheckedAt: string | null;
  checkHealth: () => Promise<void>;

  loginModalOpen: boolean;
  setLoginModalOpen: (open: boolean) => void;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isAuthorizedEmail(email: string | null | undefined): boolean {
  return (email ?? '').trim().toLowerCase() === AUTHORIZED_SUPER_ADMIN_EMAIL;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const firebaseConfig = getFirebaseConfigStatus();
  const backendUrl = getBackendBaseUrl();

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [idToken, setIdToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthGateStatus>(
    firebaseConfig.configured ? 'signed-out' : 'firebase-unconfigured'
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [adminMe, setAdminMe] = useState<AdminMeResponse | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [healthCheckedAt, setHealthCheckedAt] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setHealthLoading(true);
    setHealthError(null);
    const res = await sunopartyApi.getHealth();
    const checkedStamp = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setHealthCheckedAt(checkedStamp);
    if (res.ok && res.data) {
      setHealth(res.data);
    } else {
      setHealth(null);
      setHealthError(res.error ?? 'Failed to reach Railway /api/health.');
    }
    setHealthLoading(false);
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  const verifyOwnerAccess = useCallback(
    async (tokenOverride?: string | null, emailOverride?: string | null): Promise<boolean> => {
      const candidateEmail = emailOverride ?? null;
      const token = tokenOverride ?? (await getFreshIdToken(false));
      if (!token) {
        setAdminMe(null);
        setAuthStatus(firebaseConfig.configured ? 'signed-out' : 'firebase-unconfigured');
        setAuthError(null);
        return false;
      }

      if (candidateEmail && !isAuthorizedEmail(candidateEmail)) {
        setAdminMe(null);
        setAuthStatus('unauthorized');
        setAuthError(
          `Access denied. Only the designated Super Admin (${AUTHORIZED_SUPER_ADMIN_EMAIL}) is permitted to access this control panel.`
        );
        return false;
      }

      setAuthStatus('verifying');
      setAuthError(null);

      const res = await sunopartyApi.getAdminMe(token);
      if (res.ok && res.data) {
        const backendEmail =
          typeof res.data.email === 'string' && res.data.email.trim()
            ? res.data.email.trim()
            : candidateEmail;

        if (!isAuthorizedEmail(backendEmail)) {
          setAdminMe(null);
          setAuthStatus('unauthorized');
          setAuthError(
            `Backend session email (${backendEmail ?? 'unknown'}) does not match the authorized Super Admin (${AUTHORIZED_SUPER_ADMIN_EMAIL}).`
          );
          return false;
        }

        setAdminMe(res.data);
        setAuthStatus('authorized');
        setAuthError(null);
        return true;
      }

      setAdminMe(null);
      if (res.status === 401 || res.status === 403) {
        setAuthStatus('unauthorized');
        setAuthError(
          res.error ??
            `Railway backend rejected Super Admin authorization for ${candidateEmail ?? 'this account'} (HTTP ${res.status}). Confirm the backend owner email allowlist includes ${AUTHORIZED_SUPER_ADMIN_EMAIL}.`
        );
      } else {
        setAuthStatus('error');
        setAuthError(res.error ?? 'Could not verify Super Admin session against GET /api/admin/me.');
      }
      return false;
    },
    [firebaseConfig.configured]
  );

  useEffect(() => {
    if (!firebaseConfig.configured) return;
    const unsub = subscribeToAuth(async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setIdToken(null);
        setAdminMe(null);
        setAuthStatus('signed-out');
        setAuthError(null);
        return;
      }
      try {
        const token = await user.getIdToken(false);
        setIdToken(token);
        await verifyOwnerAccess(token, user.email);
      } catch (err) {
        setAuthStatus('error');
        setAuthError(err instanceof Error ? err.message : 'Failed to retrieve Firebase ID token.');
      }
    });
    return unsub;
  }, [firebaseConfig.configured, verifyOwnerAccess]);

  const refreshToken = useCallback(async (force = true): Promise<string | null> => {
    try {
      const token = await getFreshIdToken(force);
      setIdToken(token);
      return token;
    } catch {
      return null;
    }
  }, []);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      setAuthError(null);
      const trimmedEmail = email.trim();
      if (!isAuthorizedEmail(trimmedEmail)) {
        throw new Error(
          `Access restricted. Sign in with the authorized Super Admin account (${AUTHORIZED_SUPER_ADMIN_EMAIL}).`
        );
      }
      const user = await signInWithEmail(trimmedEmail, password);
      const token = await user.getIdToken(true);
      setFirebaseUser(user);
      setIdToken(token);
      const ok = await verifyOwnerAccess(token, user.email);
      if (ok) setLoginModalOpen(false);
    },
    [verifyOwnerAccess]
  );

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    const user = await signInWithGoogle();
    if (!isAuthorizedEmail(user.email)) {
      const deniedEmail = user.email ?? 'unknown';
      await signOutFirebase();
      setFirebaseUser(null);
      setIdToken(null);
      setAdminMe(null);
      setAuthStatus('unauthorized');
      const msg = `Access denied for ${deniedEmail}. Only the designated Super Admin (${AUTHORIZED_SUPER_ADMIN_EMAIL}) is permitted to access this control panel.`;
      setAuthError(msg);
      throw new Error(msg);
    }
    const token = await user.getIdToken(true);
    setFirebaseUser(user);
    setIdToken(token);
    const ok = await verifyOwnerAccess(token, user.email);
    if (ok) setLoginModalOpen(false);
  }, [verifyOwnerAccess]);

  const logout = useCallback(async () => {
    await signOutFirebase();
    setFirebaseUser(null);
    setIdToken(null);
    setAdminMe(null);
    setAuthError(null);
    setAuthStatus(firebaseConfig.configured ? 'signed-out' : 'firebase-unconfigured');
  }, [firebaseConfig.configured]);

  return (
    <AuthContext.Provider
      value={{
        backendUrl,
        authorizedEmail: AUTHORIZED_SUPER_ADMIN_EMAIL,
        firebaseConfig,
        firebaseUser,
        idToken,
        refreshToken,
        authStatus,
        authError,
        adminMe,
        verifyOwnerAccess,
        health,
        healthLoading,
        healthError,
        healthCheckedAt,
        checkHealth,
        loginModalOpen,
        setLoginModalOpen,
        loginWithEmail,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
