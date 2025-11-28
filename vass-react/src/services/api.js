const API_URL = 'http://localhost:3001/api';

export const api = {
  getProducts: async () => {
    const response = await fetch(`${API_URL}/products`);
    if (!response.ok) throw new Error('Erro ao buscar produtos');
    return response.json();
  },
  getProduct: async (id) => {
    const response = await fetch(`${API_URL}/products/${id}`);
    if (!response.ok) throw new Error('Erro ao buscar produto');
    return response.json();
  },
  createProduct: async (product) => {
    const response = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });
    if (!response.ok) throw new Error('Erro ao criar produto');
    return response.json();
  },
  updateProduct: async (id, product) => {
    const response = await fetch(`${API_URL}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });
    if (!response.ok) throw new Error('Erro ao atualizar produto');
    return response.json();
  },
  deleteProduct: async (id) => {
    const response = await fetch(`${API_URL}/products/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Erro ao deletar produto');
    return response.json();
  },
  getOrders: async () => {
    const response = await fetch(`${API_URL}/orders`);
    if (!response.ok) throw new Error('Erro ao buscar pedidos');
    return response.json();
  },
  createOrder: async (order) => {
    const response = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    if (!response.ok) throw new Error('Erro ao criar pedido');
    return response.json();
  },
  updateOrder: async (id, order) => {
    const response = await fetch(`${API_URL}/orders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order)
    });
    if (!response.ok) throw new Error('Erro ao atualizar pedido');
    return response.json();
  },

  getCoupons: async () => {
    const response = await fetch(`${API_URL}/coupons`);
    if (!response.ok) throw new Error('Erro ao buscar cupons');
    return response.json();
  },

  getCoupon: async (code) => {
    const response = await fetch(`${API_URL}/coupons/${code}`);
    if (!response.ok) throw new Error('Erro ao buscar cupom');
    return response.json();
  },

  createCoupon: async (coupon) => {
    const response = await fetch(`${API_URL}/coupons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(coupon)
    });
    if (!response.ok) throw new Error('Erro ao criar cupom');
    return response.json();
  },

  updateCoupon: async (id, coupon) => {
    const response = await fetch(`${API_URL}/coupons/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(coupon)
    });
    if (!response.ok) throw new Error('Erro ao atualizar cupom');
    return response.json();
  },

  deleteCoupon: async (id) => {
    const response = await fetch(`${API_URL}/coupons/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Erro ao deletar cupom');
    return response.json();
  }
};