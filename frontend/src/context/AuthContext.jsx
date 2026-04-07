import React, { createContext, useState, useCallback, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

// Decode JWT token to extract userId
const decodeToken = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [walletAddress, setWalletAddress] = useState(null);

  const apiURL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

  // Initialize axios with token
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('token', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('token');
    }
  }, [token]);

  // Fetch current user on mount if token exists
  useEffect(() => {
    if (token) {
      getCurrentUser();
    }
  }, []);

  const register = useCallback(async (userData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.post(`${apiURL}/api/auth/register`, userData);
      const payload = response.data && response.data.data ? response.data.data : response.data;
      const newToken = payload.token;
      const decoded = decodeToken(newToken);
      const userData_ = {
        userId: payload.userId || payload._id || decoded?.userId || null,
        username: payload.username,
        email: payload.email,
        role: payload.role,
        organizationName: payload.organizationName,
      };
      setToken(newToken);
      setUser(userData_);
      return { success: true, data: userData_ };
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [apiURL]);

  const login = useCallback(async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.post(`${apiURL}/api/auth/login`, { email, password });
      const payload = response.data && response.data.data ? response.data.data : response.data;
      const newToken = payload.token;
      const decoded = decodeToken(newToken);
      const userData = {
        userId: payload.userId || payload._id || decoded?.userId || null,
        username: payload.username,
        email: payload.email,
        role: payload.role,
        organizationName: payload.organizationName,
      };
      setToken(newToken);
      setUser(userData);
      return { success: true, data: userData };
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [apiURL]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setWalletAddress(null);
    setError(null);
  }, []);

  const getCurrentUser = useCallback(async () => {
    try {
      const response = await axios.get(`${apiURL}/api/auth/profile`);
      const payload = response.data && response.data.data ? response.data.data : response.data;
      const decoded = decodeToken(token);
      const userData = {
        userId: payload.userId || payload._id || decoded?.userId || null,
        username: payload.username,
        email: payload.email,
        role: payload.role,
        fullName: payload.fullName,
        organizationName: payload.organizationName,
      };
      setUser(userData);
      return userData;
    } catch (err) {
      console.error('Failed to fetch current user:', err);
      setToken(null);
      setUser(null);
    }
  }, [apiURL, token]);

  const updateProfile = useCallback(async (profileData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.put(`${apiURL}/api/auth/profile`, profileData);
      const payload = response.data && response.data.data ? response.data.data : response.data;
      setUser(payload);
      return { success: true, data: payload };
    } catch (err) {
      const message = err.response?.data?.message || 'Update failed';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [apiURL]);

  const verifyWallet = useCallback(async (walletAddress_) => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.post(`${apiURL}/api/auth/verify-wallet`, { 
        walletAddress: walletAddress_ 
      });
      const payload = response.data && response.data.data ? response.data.data : response.data;
      setWalletAddress(walletAddress_);
      setUser(payload);
      return { success: true, data: payload };
    } catch (err) {
      const message = err.response?.data?.message || 'Wallet verification failed';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [apiURL]);

  const isAuthenticated = !!token && !!user;

  const value = {
    user,
    token,
    loading,
    error,
    walletAddress,
    isAuthenticated,
    register,
    login,
    logout,
    getCurrentUser,
    updateProfile,
    verifyWallet,
    setError,
    setUser,
    setToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
