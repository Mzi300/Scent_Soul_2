/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await authAPI.getProfile();
          setUser(response.data);
        } catch {
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    initAuth().catch(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const response = await authAPI.login(credentials);
    localStorage.setItem('token', response.data.access_token);
    const profile = await authAPI.getProfile();
    setUser(profile.data);
    return profile.data;
  };

  const googleLogin = async (idToken) => {
    const response = await authAPI.googleLogin(idToken);
    const { access_token } = response.data;
    localStorage.setItem('token', access_token);
    const profile = await authAPI.getProfile();
    setUser(profile.data);
    return profile.data;
  };

  const facebookLogin = async (accessToken) => {
    const response = await authAPI.facebookLogin(accessToken);
    const { access_token } = response.data;
    localStorage.setItem('token', access_token);
    const profile = await authAPI.getProfile();
    setUser(profile.data);
    return profile.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const refreshProfile = async () => {
    const profile = await authAPI.getProfile();
    setUser(profile.data);
    return profile.data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, googleLogin, facebookLogin, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
