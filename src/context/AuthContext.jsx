import { createContext, useContext, useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
} from 'firebase/auth';
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
  isTeacherEmail,
  getAuthorizedTeacherEmail,
} from '../config/firebase';
import { classroomApi } from '../services/classroomApi';

const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = 'classpulse_auth_session_v4';
const LOCAL_ACCOUNTS_KEY = 'classpulse_local_accounts_v1';

function readLocalAccounts() {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalAccounts(accounts) {
  try {
    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore
  }
}

function mapFirebaseError(err) {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in was cancelled.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Popup was blocked by browser. Redirecting to Google Sign-In...';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network error. Please check your internet connection.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (code === 'auth/user-disabled') {
    return 'This account has been disabled.';
  }
  return err?.message || 'Authentication failed. Please try again.';
}

function isStandaloneMobilePwa() {
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  return isStandalone && isMobile;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (isFirebaseConfigured) return null;
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewStudentMode, setPreviewStudentMode] = useState(false);

  const buildSessionUser = async ({ uid, email, displayName, photoURL, provider, rosterStudentId }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const teacherCheck = isTeacherEmail(cleanEmail);

    if (teacherCheck) {
      return {
        id: uid,
        email: cleanEmail,
        role: 'teacher',
        isTeacherAccount: true,
        name: 'Sahila Mammadli',
        displayName: 'Ms. Sahila Mammadli',
        avatar: '👩‍🏫',
        photoURL: photoURL || '',
        provider,
        className: 'Homeroom • 30 Students',
      };
    }

    const { student } = await classroomApi.linkOrCreateStudentAccount({
      email: cleanEmail,
      name: displayName,
      rosterStudentId,
    });

    return {
      id: uid,
      email: cleanEmail,
      role: 'student',
      isTeacherAccount: false,
      studentId: student.id,
      name: student.name,
      displayName: student.name,
      avatar: student.avatar || '🧑‍🎓',
      photoURL: photoURL || '',
      provider,
      className: 'Student Portal',
    };
  };

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return undefined;
    }

    // Complete any pending mobile redirect login
    getRedirectResult(auth).catch(() => {});

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (fbUser) {
          const pendingRosterId = sessionStorage.getItem('classpulse_pending_roster_id') || '';
          const pendingName = sessionStorage.getItem('classpulse_pending_display_name') || '';
          sessionStorage.removeItem('classpulse_pending_roster_id');
          sessionStorage.removeItem('classpulse_pending_display_name');

          const session = await buildSessionUser({
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName || pendingName,
            photoURL: fbUser.photoURL,
            provider: fbUser.providerData?.[0]?.providerId || 'firebase',
            rosterStudentId: pendingRosterId,
          });
          setUser(session);
        } else {
          setUser(null);
          setPreviewStudentMode(false);
        }
      } catch (err) {
        console.error('Auth state sync error:', err);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (isFirebaseConfigured) return;
    try {
      if (user) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      else localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, [user]);

  const signInWithGoogle = async () => {
    setIsSubmitting(true);
    try {
      if (isFirebaseConfigured && auth && googleProvider) {
        if (isStandaloneMobilePwa()) {
          await signInWithRedirect(auth, googleProvider);
          return;
        }
        try {
          await signInWithPopup(auth, googleProvider);
        } catch (popupErr) {
          if (
            popupErr?.code === 'auth/popup-blocked' ||
            popupErr?.code === 'auth/operation-not-supported-in-this-environment'
          ) {
            await signInWithRedirect(auth, googleProvider);
            return;
          }
          throw popupErr;
        }
      } else {
        const teacherEmail = getAuthorizedTeacherEmail();
        const session = await buildSessionUser({
          uid: `local-google-${Date.now()}`,
          email: teacherEmail,
          displayName: 'Ms. Sahila Mammadli',
          provider: 'google-local',
        });
        setUser(session);
      }
    } catch (err) {
      throw new Error(mapFirebaseError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const signInWithEmail = async (email, password) => {
    setIsSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (isFirebaseConfigured && auth) {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
      } else {
        if (!cleanEmail || !password) throw new Error('Please enter both email and password.');
        const accounts = readLocalAccounts();
        const found = accounts.find(a => a.email === cleanEmail);
        if (!found) {
          if (isTeacherEmail(cleanEmail) && password.length >= 6) {
            const session = await buildSessionUser({
              uid: 'local-teacher',
              email: cleanEmail,
              displayName: 'Ms. Sahila Mammadli',
              provider: 'password-local',
            });
            setUser(session);
            return;
          }
          throw new Error('Invalid email or password.');
        }
        if (found.password !== password) {
          throw new Error('Invalid email or password.');
        }
        const session = await buildSessionUser({
          uid: found.uid,
          email: found.email,
          displayName: found.name,
          provider: 'password-local',
          rosterStudentId: found.rosterStudentId,
        });
        setUser(session);
      }
    } catch (err) {
      throw new Error(err?.code ? mapFirebaseError(err) : err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const signUpStudent = async ({ fullName, email, password, rosterStudentId }) => {
    setIsSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (!fullName.trim()) throw new Error('Full name is required.');
      if (!cleanEmail.includes('@')) throw new Error('Please enter a valid email address.');
      if (password.length < 6) throw new Error('Password must be at least 6 characters.');

      if (isFirebaseConfigured && auth) {
        sessionStorage.setItem('classpulse_pending_display_name', fullName.trim());
        if (rosterStudentId) {
          sessionStorage.setItem('classpulse_pending_roster_id', rosterStudentId);
        }
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: fullName.trim() });
      } else {
        const accounts = readLocalAccounts();
        if (accounts.some(a => a.email === cleanEmail)) {
          throw new Error('An account with this email already exists.');
        }
        const newAcc = {
          uid: `local-${Date.now()}`,
          name: fullName.trim(),
          email: cleanEmail,
          password,
          rosterStudentId: rosterStudentId || '',
        };
        writeLocalAccounts([...accounts, newAcc]);
        const session = await buildSessionUser({
          uid: newAcc.uid,
          email: newAcc.email,
          displayName: newAcc.name,
          provider: 'password-local',
          rosterStudentId: newAcc.rosterStudentId,
        });
        setUser(session);
      }
    } catch (err) {
      throw new Error(err?.code ? mapFirebaseError(err) : err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetPassword = async (email) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Please enter your email address first.');
    }
    if (isFirebaseConfigured && auth) {
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
      } catch (err) {
        throw new Error(mapFirebaseError(err));
      }
    }
  };

  const togglePreviewStudentMode = () => {
    if (!user?.isTeacherAccount) return;
    setPreviewStudentMode(prev => !prev);
  };

  const logout = async () => {
    setPreviewStudentMode(false);
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    setUser(null);
  };

  const effectiveRole = user?.isTeacherAccount
    ? (previewStudentMode ? 'student' : 'teacher')
    : 'student';

  return (
    <AuthContext.Provider
      value={{
        user,
        role: effectiveRole,
        isTeacherAccount: Boolean(user?.isTeacherAccount),
        previewStudentMode,
        isAuthenticated: !!user,
        authLoading,
        isSubmitting,
        signInWithGoogle,
        signInWithEmail,
        signUpStudent,
        resetPassword,
        togglePreviewStudentMode,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
