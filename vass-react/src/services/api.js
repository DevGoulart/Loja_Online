const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return input.replace(/<[^>]*>/g, '').trim();
  }
  if (typeof input === 'object' && input !== null) {
    const sanitized = {};
    for (const key in input) {
      sanitized[key] = sanitizeInput(input[key]);
    }
    return sanitized;
  }
  return input;
};

const fetchWithTimeout = async (url, options = {}, timeout = 10000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    if (error.name === 'AbortError') {
      throw new Error('Tempo de requisição esgotado');
    }
    throw error;
  }
};

export const api = {
  getProducts: async () => {
    const response = await fetchWithTimeout(`${API_URL}/products`);
    if (!response.ok) throw new Error('Erro ao buscar produtos');
    return response.json();
  },
  getProduct: async (id) => {
    const sanitizedId = parseInt(id);
    if (isNaN(sanitizedId)) throw new Error('ID inválido');
    const response = await fetchWithTimeout(`${API_URL}/products/${sanitizedId}`);
    if (!response.ok) throw new Error('Erro ao buscar produto');
    return response.json();
  },
  createProduct: async (product) => {
    const sanitizedProduct = sanitizeInput(product);
    const response = await fetchWithTimeout(`${API_URL}/products`, {
      method: 'POST',
      body: JSON.stringify(sanitizedProduct)
    });
    if (!response.ok) throw new Error('Erro ao criar produto');
    return response.json();
  },
  updateProduct: async (id, product) => {
    const sanitizedId = parseInt(id);
    const sanitizedProduct = sanitizeInput(product);
    if (isNaN(sanitizedId)) throw new Error('ID inválido');
    const response = await fetchWithTimeout(`${API_URL}/products/${sanitizedId}`, {
      method: 'PUT',
      body: JSON.stringify(sanitizedProduct)
    });
    if (!response.ok) throw new Error('Erro ao atualizar produto');
    return response.json();
  },
  deleteProduct: async (id) => {
    const sanitizedId = parseInt(id);
    if (isNaN(sanitizedId)) throw new Error('ID inválido');
    const response = await fetchWithTimeout(`${API_URL}/products/${sanitizedId}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Erro ao deletar produto');
    return response.json();
  },
  getOrders: async () => {
    const response = await fetchWithTimeout(`${API_URL}/orders`);
    if (!response.ok) throw new Error('Erro ao buscar pedidos');
    return response.json();
  },
  createOrder: async (order) => {
    const sanitizedOrder = sanitizeInput(order);
    const response = await fetchWithTimeout(`${API_URL}/orders`, {
      method: 'POST',
      body: JSON.stringify(sanitizedOrder)
    });
    if (!response.ok) throw new Error('Erro ao criar pedido');
    return response.json();
  },
  updateOrder: async (id, order) => {
    const sanitizedId = parseInt(id);
    const sanitizedOrder = sanitizeInput(order);
    if (isNaN(sanitizedId)) throw new Error('ID inválido');
    const response = await fetchWithTimeout(`${API_URL}/orders/${sanitizedId}`, {
      method: 'PUT',
      body: JSON.stringify(sanitizedOrder)
    });
    if (!response.ok) throw new Error('Erro ao atualizar pedido');
    return response.json();
  },

  deleteOrder: async (id) => {
    const sanitizedId = parseInt(id);
    if (isNaN(sanitizedId)) throw new Error('ID inválido');
    const response = await fetchWithTimeout(`${API_URL}/orders/${sanitizedId}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Erro ao deletar pedido');
    return response.json();
  },

  getCoupons: async () => {
    const response = await fetchWithTimeout(`${API_URL}/coupons`);
    if (!response.ok) throw new Error('Erro ao buscar cupons');
    return response.json();
  },

  getCoupon: async (code) => {
    const sanitizedCode = sanitizeInput(code).toUpperCase();
    const response = await fetchWithTimeout(`${API_URL}/coupons/${sanitizedCode}`);
    if (!response.ok) throw new Error('Erro ao buscar cupom');
    return response.json();
  },

  createCoupon: async (coupon) => {
    const sanitizedCoupon = sanitizeInput(coupon);
    const response = await fetchWithTimeout(`${API_URL}/coupons`, {
      method: 'POST',
      body: JSON.stringify(sanitizedCoupon)
    });
    if (!response.ok) throw new Error('Erro ao criar cupom');
    return response.json();
  },

  updateCoupon: async (id, coupon) => {
    const sanitizedId = parseInt(id);
    const sanitizedCoupon = sanitizeInput(coupon);
    if (isNaN(sanitizedId)) throw new Error('ID inválido');
    const response = await fetchWithTimeout(`${API_URL}/coupons/${sanitizedId}`, {
      method: 'PUT',
      body: JSON.stringify(sanitizedCoupon)
    });
    if (!response.ok) throw new Error('Erro ao atualizar cupom');
    return response.json();
  },

  deleteCoupon: async (id) => {
    const sanitizedId = parseInt(id);
    if (isNaN(sanitizedId)) throw new Error('ID inválido');
    const response = await fetchWithTimeout(`${API_URL}/coupons/${sanitizedId}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Erro ao deletar cupom');
    return response.json();
  }
};