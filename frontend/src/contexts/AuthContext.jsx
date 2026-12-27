import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getStoredToken, setStoredToken } from '../api/client';

const AuthContext = createContext(null);

export const getDashboardPath = (role) => {
  switch (role) {
    case 'professional':
      return '/professional-dashboard';
    case 'admin':
      return '/admin-dashboard';
    case 'customer-support':
      return '/customer-support-dashboard';
    default:
      return '/user-dashboard';
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [professionalProfile, setProfessionalProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setProfessionalProfile(null);
      setLoading(false);
      return;
    }
    try {
      const data = await api.get('/auth/me');
      setUser(data.user);
      setProfessionalProfile(data.professional || null);
    } catch {
      setStoredToken(null);
      setUser(null);
      setProfessionalProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email, password, role) => {
    const data = await api.post('/auth/login', { email, password, role });
    setStoredToken(data.token);
    setUser(data.user);
    await refreshUser();
    return data.user;
  };

  const signup = async (payload) => {
    const data = await api.post('/auth/signup', payload);
    setStoredToken(data.token);
    setUser(data.user);
    await refreshUser();
    return data.user;
  };

  const setSession = (token, nextUser, nextProfessional = null) => {
    setStoredToken(token);
    setUser(nextUser);
    setProfessionalProfile(nextProfessional);
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
    setProfessionalProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        professionalProfile,
        loading,
        isAuthenticated: Boolean(user),
        login,
        signup,
        setSession,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
