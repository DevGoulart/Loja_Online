import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const result = await authService.login(email, password);
      if (result.success) {
        setUser(result.user);
      }
      return result;
    } catch (error) {
      console.error('Erro no login:', error);
      return { success: false, error: error.message || 'Erro de conexão' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const result = await authService.register(userData);
      if (result.success) {
        setUser(result.user);
      }
      return result;
    } catch (error) {
      console.error('Erro no registro:', error);
      return { success: false, error: error.message || 'Erro de conexão' };
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async (email) => {
    setLoading(true);
    try {
      return await authService.forgotPassword(email);
    } catch (error) {
      console.error('Erro ao solicitar recuperação:', error);
      return { success: false, error: error.message || 'Erro de conexão' };
    } finally {
      setLoading(false);
    }
  };

  const verifyResetCode = async (email, code) => {
    setLoading(true);
    try {
      return await authService.verifyResetCode(email, code);
    } catch (error) {
      console.error('Erro ao verificar código:', error);
      return { success: false, error: error.message || 'Erro de conexão' };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email, token, newPassword) => {
    setLoading(true);
    try {
      return await authService.resetPassword(email, token, newPassword);
    } catch (error) {
      console.error('Erro ao redefinir senha:', error);
      return { success: false, error: error.message || 'Erro de conexão' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('adminAuth');
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const isAdmin = () => {
    return user?.role === 'admin';
  };

  const isAuthenticated = () => {
    return user !== null;
  };

  const value = {
    user,
    login,
    register,
    forgotPassword,
    verifyResetCode,
    resetPassword,
    logout,
    updateUser,
    isAdmin,
    isAuthenticated,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};