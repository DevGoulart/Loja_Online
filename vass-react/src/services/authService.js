import { fetchWithTimeout, sanitizeInput } from './api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const authService = {
  login: async (email, password) => {
    try {
      const sanitizedData = sanitizeInput({ email, password });
      const response = await fetchWithTimeout(`${API_URL}/auth/login`, {
        method: 'POST',
        body: JSON.stringify(sanitizedData)
      });
      
      if (response.success) {
        return { success: true, user: response.user };
      } else {
        return { success: false, error: response.error || 'Credenciais inválidas' };
      }
    } catch (error) {
      console.error('Erro no login:', error);
      return { 
        success: false, 
        error: error.message || 'Erro de conexão. Verifique se o servidor está rodando.' 
      };
    }
  },

  register: async (userData) => {
    try {
      const sanitizedData = sanitizeInput(userData);
      const response = await fetchWithTimeout(`${API_URL}/auth/register`, {
        method: 'POST',
        body: JSON.stringify(sanitizedData)
      });
      
      if (response.success) {
        return { success: true, user: response.user };
      } else {
        return { success: false, error: response.error || 'Erro ao criar conta' };
      }
    } catch (error) {
      console.error('Erro no registro:', error);
      return { 
        success: false, 
        error: error.message || 'Erro de conexão. Verifique se o servidor está rodando.' 
      };
    }
  },

  forgotPassword: async (email) => {
    try {
      const sanitizedData = sanitizeInput({ email });
      return await fetchWithTimeout(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        body: JSON.stringify(sanitizedData)
      });
    } catch (error) {
      console.error('Erro ao solicitar recuperação:', error);
      return { 
        success: false, 
        error: error.message || 'Erro de conexão. Verifique se o servidor está rodando.' 
      };
    }
  },

  verifyResetCode: async (email, code) => {
    try {
      const sanitizedData = sanitizeInput({ email, code });
      return await fetchWithTimeout(`${API_URL}/auth/verify-reset-code`, {
        method: 'POST',
        body: JSON.stringify(sanitizedData)
      });
    } catch (error) {
      console.error('Erro ao verificar código:', error);
      return { 
        success: false, 
        error: error.message || 'Erro de conexão. Verifique se o servidor está rodando.' 
      };
    }
  },

  resetPassword: async (email, token, newPassword) => {
    try {
      const sanitizedData = sanitizeInput({ email, token, newPassword });
      return await fetchWithTimeout(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        body: JSON.stringify(sanitizedData)
      });
    } catch (error) {
      console.error('Erro ao redefinir senha:', error);
      return { 
        success: false, 
        error: error.message || 'Erro de conexão. Verifique se o servidor está rodando.' 
      };
    }
  }
};

