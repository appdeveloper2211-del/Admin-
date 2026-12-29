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
