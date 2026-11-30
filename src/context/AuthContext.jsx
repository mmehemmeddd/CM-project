import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const AUTH_STORAGE_KEY = 'classpulse_auth_user';

/**
 * AuthProvider manages teacher authentication state.
 * Structured so real Google OAuth (e.g., @react-oauth/google or Firebase Auth)
 * can be plugged into `loginWithGoogle` without changing consumer components.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Failed to persist auth user:', e);
    }
  }, [user]);

  // Future Google OAuth entry point: replace the simulated delay with real OAuth token exchange
  const loginWithGoogle = async () => {
    setIsLoggingIn(true);
    await new Promise((resolve) => setTimeout(resolve, 450));
    setUser({
      id: 'google-demo-teacher',
      name: 'Ms. Taylor',
      email: 'taylor@classpulse.edu',
      avatar: '👩‍🏫',
      provider: 'google',
      className: 'Room 204 • Grade 5',
    });
    setIsLoggingIn(false);
  };

  const loginQuickTeacher = (name, email) => {
    const trimmedName = name.trim() || 'Teacher';
    const trimmedEmail = email.trim() || 'teacher@classpulse.edu';
    setUser({
      id: `teacher-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      avatar: '🧑‍🏫',
      provider: 'quick',
      className: 'My Classroom',
    });
  };

  const loginDemoClass = () => {
    setUser({
      id: 'demo-class-teacher',
      name: 'Demo Teacher',
      email: 'demo@classpulse.edu',
      avatar: '🌟',
      provider: 'demo',
      className: 'Demo Class • 5B',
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
        loginQuickTeacher,
        loginDemoClass,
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
