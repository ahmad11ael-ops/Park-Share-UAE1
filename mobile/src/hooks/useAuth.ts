import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import * as SecureStore from 'expo-secure-store';
import { User } from '../types';
import { apiClient } from '../services/api';

WebBrowser.maybeCompleteAuthSession();

const AUTH_TOKEN_KEY = 'parkshare_auth_token';
const AUTH_USER_KEY = 'parkshare_user';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const API_URL = process.env.EXPO_PUBLIC_API_URL || '';

  const checkAuth = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
      const storedUser = await SecureStore.getItemAsync(AUTH_USER_KEY);
      
      if (token && storedUser) {
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setUser(JSON.parse(storedUser));
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(async () => {
    try {
      setIsLoading(true);
      
      const redirectUri = AuthSession.makeRedirectUri({
        scheme: 'parkshare',
        path: 'auth',
      });

      const result = await WebBrowser.openAuthSessionAsync(
        `${API_URL}/api/auth/mobile-login?redirect_uri=${encodeURIComponent(redirectUri)}`,
        redirectUri
      );

      if (result.type === 'success' && result.url) {
        const url = new URL(result.url);
        const token = url.searchParams.get('token');
        const userDataStr = url.searchParams.get('user');
        
        if (token && userDataStr) {
          const userData = JSON.parse(decodeURIComponent(userDataStr));
          
          await SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
          await SecureStore.setItemAsync(AUTH_USER_KEY, JSON.stringify(userData));
          
          apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          setUser(userData);
          setIsAuthenticated(true);
        }
      }
    } catch (error) {
      console.error('Login failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [API_URL]);

  const logout = useCallback(async () => {
    try {
      await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
      await SecureStore.deleteItemAsync(AUTH_USER_KEY);
      delete apiClient.defaults.headers.common['Authorization'];
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    checkAuth,
  };
}

export { AuthContext };
