import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  // Migrate from persistent localStorage: clear any legacy token so it doesn't linger across tab closures
  if (typeof window !== 'undefined' && localStorage.getItem('token')) {
    localStorage.removeItem('token');
  }
  const [token, setToken] = useState(sessionStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = async () => {
    try {
      if (!token) {
        setLoading(false);
        return;
      }
      const response = await api.get('/auth/me');
      setUser(response.data.user);
    } catch (error) {
      sessionStorage.removeItem('token');
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, [token]);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { token: newToken, user: userData } = response.data;
    sessionStorage.setItem('token', newToken);
    localStorage.removeItem('token');
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const register = async (name, email, password, username) => {
    const response = await api.post('/auth/register', { name, email, password, username });
    const { token: newToken, user: userData } = response.data;
    sessionStorage.setItem('token', newToken);
    localStorage.removeItem('token');
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    sessionStorage.removeItem('token');
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser: fetchCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
