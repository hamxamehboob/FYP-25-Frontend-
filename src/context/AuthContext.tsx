import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

type User = {
  id: string;
  email: string;
  name: string;
};

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = 'http://localhost:5000/api';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('auth:token');
    const userData = localStorage.getItem('auth:user');

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      } catch {
        localStorage.removeItem('auth:token');
        localStorage.removeItem('auth:user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string, name?: string) => {
    try {
      const endpoint = name ? '/auth/signup' : '/auth/login';
      const body = name ? { name, email, password } : { email, password };
      const url = `${API_BASE_URL}${endpoint}`;

      console.log('AuthContext: Attempting login/signup', { endpoint, url, body: { ...body, password: '***' } });

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      console.log('AuthContext: Fetch response status:', response.status, response.statusText);

      const data = await response.json();
      console.log('AuthContext: Response data:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      // Store token and user data
      localStorage.setItem('auth:token', data.token);
      localStorage.setItem('auth:user', JSON.stringify(data.user));
      setUser(data.user);
    } catch (error) {
      console.error('AuthContext: Login/signup error:', error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('auth:token');
    localStorage.removeItem('auth:user');
  };

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, login, logout, loading }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
