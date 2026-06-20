import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { setAccessToken, getAccessToken } from '../services/api';
import authService from '../services/auth.service';
import type { User, AuthContextType } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to decode JWT payload without external libraries
const decodeToken = (token: string): User | null => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    const payload = JSON.parse(jsonPayload);
    
    // ASP.NET Core claims mapping
    const username = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || payload.sub;
    const role = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || payload.role;
    
    return { username, role };
  } catch (e) {
    console.error('Error decoding JWT token', e);
    return null;
  }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Check login status on mount (silent refresh check)
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Fetch products as a lightweight ping. If a refresh cookie exists, 
        // the transparent refresh middleware will execute and return a new access token.
        await api.get('/products');
        const token = getAccessToken();
        if (token) {
          const profile = decodeToken(token);
          setUser(profile);
        }
      } catch (err) {
        // Not authenticated
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      const accessToken = await authService.login(username, password);
      setAccessToken(accessToken);
      const profile = decodeToken(accessToken);
      setUser(profile);
    } catch (err: any) {
      setUser(null);
      throw new Error(err.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
    } catch (err) {
      console.error('Logout error', err);
    } finally {
      setAccessToken('');
      setUser(null);
      setLoading(false);
    }
  };

  const register = async (username: string, password: string, role: string) => {
    try {
      await authService.register(username, password, role);
    } catch (err: any) {
      throw new Error(err.message || 'Registration failed');
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
