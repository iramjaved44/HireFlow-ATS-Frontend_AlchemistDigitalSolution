import React, { createContext, useContext, useState } from 'react';
import { api } from '../services/api';

const AUTH_STORAGE_KEY = 'hireflow_auth_v1';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : { token: null, user: null, tenant: null };
    } catch {
      return { token: null, user: null, tenant: null };
    }
  });

  const login = async (credentials) => {
    const result = await api.login(credentials);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(result));
    setAuthState(result);
    return result;
  };

  const signup = async (payload) => {
    const result = await api.signup(payload);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(result));
    setAuthState(result);
    return result;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setAuthState({ token: null, user: null, tenant: null });
  };

  return (
    <AuthContext.Provider
      value={{
        token: authState.token,
        user: authState.user,
        tenant: authState.tenant,
        isAuthenticated: Boolean(authState.token && authState.user),
        login,
        signup,
        logout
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
