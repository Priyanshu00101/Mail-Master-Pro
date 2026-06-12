import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getProfile, login as loginApi, register as registerApi, updateProfile as updateProfileApi } from '../services/authService';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(() => localStorage.getItem('mailmaster-token'));

  const fetchProfile = useCallback(async () => {
    try {
      const res = await getProfile();
      const profileData = res.data.data || res.data.user || res.data;
      setUser(profileData);
    } catch (err) {
      localStorage.removeItem('mailmaster-token');
      setToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchProfile().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token, fetchProfile]);

  const login = async (email, password, rememberMe = false) => {
    const res = await loginApi({ email, password });
    const data = res.data;
    const payload = data.data || data;
    const authToken = payload.token || data.token;
    if (authToken) {
      localStorage.setItem('mailmaster-token', authToken);
      setToken(authToken);
      setUser(payload.user || data.user || payload);
    }
    return data;
  };

  const register = async (name, email, password) => {
    const res = await registerApi({ name, email, password });
    const data = res.data;
    const payload = data.data || data;
    const authToken = payload.token || data.token;
    if (authToken) {
      localStorage.setItem('mailmaster-token', authToken);
      setToken(authToken);
      setUser(payload.user || data.user || payload);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('mailmaster-token');
    setToken(null);
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateProfile = async (data) => {
    const res = await updateProfileApi(data);
    const updated = res.data.data || res.data.user || res.data;
    setUser(prev => ({ ...prev, ...updated }));
    return updated;
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
    fetchProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
