import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = 'classpulse_auth_user_v2';

export const DEFAULT_TEACHER = {
  id: 'teacher-sahila-mammadli',
  name: 'Sahila Mammadli',
  displayName: 'Ms. Sahila Mammadli',
  email: 'sahila.mammadli@classpulse.edu',
  avatar: '👩‍🏫',
  provider: 'default',
  className: 'Homeroom • 30 Students',
};

/**
 * AuthProvider manages teacher authentication state.
 * Default profile is set to Sahila Mammadli for instant classroom readiness,
 * while keeping Google OAuth (`loginWithGoogle`) ready to plug in later.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved === 'LOGGED_OUT') return null;
      return saved ? JSON.parse(saved) : DEFAULT_TEACHER;
    } catch {
      return DEFAULT_TEACHER;
    }
  });
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.setItem(AUTH_STORAGE_KEY, 'LOGGED_OUT');
      }
    } catch (e) {
      console.warn('Failed to persist auth user:', e);
    }
  }, [user]);

  // Future Google OAuth entry point
  const loginWithGoogle = async () => {
    setIsLoggingIn(true);
    await new Promise((resolve) => setTimeout(resolve, 400));
    setUser({
      ...DEFAULT_TEACHER,
      id: 'google-sahila-mammadli',
      provider: 'google',
    });
    setIsLoggingIn(false);
  };

  const loginAsDefaultTeacher = () => {
    setUser(DEFAULT_TEACHER);
  };

  const loginQuickTeacher = (name, email) => {
    const trimmedName = name.trim() || 'Sahila Mammadli';
    const trimmedEmail = email.trim() || 'teacher@classpulse.edu';
    setUser({
      id: `teacher-${Date.now()}`,
      name: trimmedName,
      displayName: trimmedName,
      email: trimmedEmail,
      avatar: '🧑‍🏫',
      provider: 'quick',
      className: 'My Classroom',
    });
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoggingIn,
        loginWithGoogle,
        loginAsDefaultTeacher,
        loginQuickTeacher,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
