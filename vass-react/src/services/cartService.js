import { fetchWithTimeout, sanitizeInput } from './api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export const cartService = {
  getCart: async (userId) => {
    try {
      const data = await fetchWithTimeout(`${API_URL}/cart/${userId}`);
      return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    } catch (error) {
      console.error('Erro ao carregar carrinho:', error);
      if (error.status === 404) {
        return {};
      }
      throw error;
    }
  },

  saveCart: async (userId, items) => {
    try {
      const itemsObject = items && typeof items === 'object' && !Array.isArray(items)
        ? items
        : {};
      
      const sanitizedItems = sanitizeInput(itemsObject);
      return await fetchWithTimeout(`${API_URL}/cart/${userId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items: sanitizedItems })
      });
    } catch (error) {
      console.error('Erro ao salvar carrinho:', error);
      throw error;
    }
  },

  clearCart: async (userId) => {
    try {
      return await fetchWithTimeout(`${API_URL}/cart/${userId}`, {
        method: 'DELETE'
      });
    } catch (error) {
      console.error('Erro ao limpar carrinho:', error);
      throw error;
    }
  }
};

