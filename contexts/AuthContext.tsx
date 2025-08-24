import React, { createContext, useContext, useState, useEffect } from 'react';
import { StorageService } from '@/services/storage';
import { apiService } from '@/services/api';
import type { AuthState, Manager, Restaurant } from '@/types';

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateRestaurant: (restaurant: Restaurant) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    manager: null,
    restaurant: null,
    token: null,
  });

  useEffect(() => {
    // Check for existing auth token on app start
    checkAuthToken();
  }, []);

  const checkAuthToken = async () => {
    try {
      const token = await StorageService.getAuthToken();
      if (token) {
        apiService.setToken(token);
        // Verify token is still valid and get manager info
        const managerData = await apiService.getManagerProfile();
        setAuthState({
          isAuthenticated: true,
          manager: managerData.manager,
          restaurant: managerData.restaurant,
          token,
        });
      }
    } catch (error) {
      // Token is invalid, clear it
      await StorageService.removeAuthToken();
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await apiService.login(email, password);
      
      // Save token
      await StorageService.saveAuthToken(response.token);
      apiService.setToken(response.token);

      // Get manager profile and restaurant info
      const managerData = await apiService.getManagerProfile();

      setAuthState({
        isAuthenticated: true,
        manager: managerData.manager,
        restaurant: managerData.restaurant,
        token: response.token,
      });
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await StorageService.removeAuthToken();
      apiService.setToken('');
      setAuthState({
        isAuthenticated: false,
        manager: null,
        restaurant: null,
        token: null,
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateRestaurant = (restaurant: Restaurant) => {
    setAuthState(prev => ({
      ...prev,
      restaurant,
    }));
  };

  return (
    <AuthContext.Provider value={{
      ...authState,
      login,
      logout,
      updateRestaurant,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}