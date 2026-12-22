import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '@/services/api';

const AuthContext = createContext(null);
const SESSION_FLAG = 'pos_session_active';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendModules, setBackendModules] = useState(null);

  const fetchSession = useCallback(async () => {
    try {
      const hasActiveTabSession = sessionStorage.getItem(SESSION_FLAG) === '1';
      const healthPromise = api.get('/health');
      const mePromise = hasActiveTabSession ? api.get('/auth/me') : Promise.resolve(null);

      const [meRes, healthRes] = await Promise.allSettled([mePromise, healthPromise]);

      if (meRes.status === 'fulfilled' && meRes.value?.data?.user) {
        setUser(meRes.value.data.user);
      } else {
        sessionStorage.removeItem(SESSION_FLAG);
        setUser(null);
      }

      if (healthRes.status === 'fulfilled') {
        setBackendModules(healthRes.value.data.modules || null);
      }
    } catch {
      sessionStorage.removeItem(SESSION_FLAG);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSession();
    const handleUnauthorized = () => {
      sessionStorage.removeItem(SESSION_FLAG);
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [fetchSession]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    sessionStorage.setItem(SESSION_FLAG, '1');
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      sessionStorage.removeItem(SESSION_FLAG);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        backendModules,
        login,
        logout,
        refreshSession: fetchSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
