import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  setPersistence(auth, browserLocalPersistence).catch(() => {});
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
}

export const DEFAULT_TEACHER_EMAIL =
  import.meta.env.VITE_TEACHER_EMAIL || 'muhammad.mammdv@gmail.com';

const TEACHER_EMAIL_KEY = 'classpulse_authorized_teacher_email';

export function getAuthorizedTeacherEmail() {
  if (import.meta.env.VITE_TEACHER_EMAIL) {
    return import.meta.env.VITE_TEACHER_EMAIL.trim().toLowerCase();
  }
  try {
    const saved = localStorage.getItem(TEACHER_EMAIL_KEY);
    return (saved || DEFAULT_TEACHER_EMAIL).trim().toLowerCase();
  } catch {
    return DEFAULT_TEACHER_EMAIL.trim().toLowerCase();
  }
}

export function setAuthorizedTeacherEmail(email) {
  try {
    localStorage.setItem(TEACHER_EMAIL_KEY, email.trim().toLowerCase());
  } catch {
    // ignore
  }
}

export function isTeacherEmail(email) {
  if (!email) return false;
  return email.trim().toLowerCase() === getAuthorizedTeacherEmail();
}

export { auth, db, googleProvider };
