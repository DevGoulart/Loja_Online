import { fetchWithTimeout, sanitizeInput } from './api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const userService = {
  updateUser: async (userId, userData) => {
    try {
      const sanitizedData = sanitizeInput({ userId, ...userData });
      return await fetchWithTimeout(`${API_URL}/users/update`, {
        method: 'PUT',
        body: JSON.stringify(sanitizedData)
      });
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      throw error;
    }
  },

  changePassword: async (userId, currentPassword, newPassword) => {
    try {
      const sanitizedData = sanitizeInput({ userId, currentPassword, newPassword });
      return await fetchWithTimeout(`${API_URL}/users/change-password`, {
        method: 'POST',
        body: JSON.stringify(sanitizedData)
      });
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      throw error;
    }
  }
};

