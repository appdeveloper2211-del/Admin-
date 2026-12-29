import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
  type User,
} from 'firebase/auth';

export interface FirebaseClientConfigStatus {
  configured: boolean;
  missingKeys: string[];
  projectId: string | null;
  authDomain: string | null;
}

const ENV_MAP = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

const REQUIRED_KEYS: { envName: string; value: string | undefined }[] = [
  { envName: 'VITE_FIREBASE_API_KEY', value: ENV_MAP.apiKey },
  { envName: 'VITE_FIREBASE_AUTH_DOMAIN', value: ENV_MAP.authDomain },
  { envName: 'VITE_FIREBASE_PROJECT_ID', value: ENV_MAP.projectId },
  { envName: 'VITE_FIREBASE_APP_ID', value: ENV_MAP.appId },
];

export function getFirebaseConfigStatus(): FirebaseClientConfigStatus {
  const missingKeys = REQUIRED_KEYS.filter((k) => !k.value || !k.value.trim()).map((k) => k.envName);
  return {
    configured: missingKeys.length === 0,
    missingKeys,
    projectId: ENV_MAP.projectId?.trim() || null,
    authDomain: ENV_MAP.authDomain?.trim() || null,
  };
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;

function getFirebaseAuth(): Auth | null {
  const status = getFirebaseConfigStatus();
  if (!status.configured) return null;

  if (!cachedApp) {
    const existing = getApps();
    cachedApp =
      existing.length > 0
        ? existing[0]
        : initializeApp({
            apiKey: ENV_MAP.apiKey!.trim(),
            authDomain: ENV_MAP.authDomain!.trim(),
            projectId: ENV_MAP.projectId!.trim(),
            storageBucket: ENV_MAP.storageBucket?.trim() || undefined,
            messagingSenderId: ENV_MAP.messagingSenderId?.trim() || undefined,
            appId: ENV_MAP.appId!.trim(),
          });
  }

  if (!cachedAuth) {
    cachedAuth = getAuth(cachedApp);
  }
  return cachedAuth;
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error('Firebase Web SDK environment variables are not configured yet.');
  }
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function signInWithGoogle(): Promise<User> {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error('Firebase Web SDK environment variables are not configured yet.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

export async function signOutFirebase(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await firebaseSignOut(auth);
}

export async function getFreshIdToken(forceRefresh = false): Promise<string | null> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) return null;
  return auth.currentUser.getIdToken(forceRefresh);
}

export function formatFirebaseAuthError(err: unknown): { code: string | null; message: string } {
  const rawCode =
    err && typeof err === 'object' && 'code' in err && typeof (err as { code: unknown }).code === 'string'
      ? (err as { code: string }).code
      : null;
  const rawMessage = err instanceof Error ? err.message : 'Firebase sign-in failed.';

  if (!rawCode) {
    return { code: null, message: rawMessage };
  }

  const guidanceMap: Record<string, string> = {
    'auth/operation-not-allowed':
      'The requested sign-in provider is disabled in Firebase Console (Authentication → Sign-in method) for this project, or a disallowed auth operation was triggered.',
    'auth/invalid-credential':
      'Email/Password sign-in was rejected. Verify the account exists with the Email/Password provider linked in Firebase Console and that the password is correct.',
    'auth/wrong-password':
      'Incorrect password for this account.',
    'auth/user-not-found':
      'No Firebase user found with this email address.',
    'auth/unauthorized-domain':
      'This domain is not listed under Firebase Console → Authentication → Settings → Authorized domains.',
    'auth/too-many-requests':
      'Too many failed attempts. Wait briefly before trying again.',
    'auth/user-disabled':
      'This Firebase account is disabled in Firebase Console → Authentication → Users.',
    'auth/network-request-failed':
      'Network error contacting Firebase Auth. Check connectivity or browser extensions.',
    'auth/popup-closed-by-user':
      'The Google sign-in popup was closed before completing authentication.',
    'auth/popup-blocked':
      'Your browser blocked the Google sign-in popup. Allow popups for this site and try again.',
    'auth/cancelled-popup-request':
      'Another sign-in popup was opened before the previous one completed.',
    'auth/account-exists-with-different-credential':
      'An account already exists with this email using a different sign-in provider.',
  };

  const detail = guidanceMap[rawCode];
  return {
    code: rawCode,
    message: detail ? `[${rawCode}] ${detail}` : `[${rawCode}] ${rawMessage}`,
  };
}

