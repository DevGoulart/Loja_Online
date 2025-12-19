const API_URL = import.meta.env.VITE_API_URL || '/api';

export class HTTPError extends Error {
  constructor(message, status, response) {
    super(message);
    this.name = 'HTTPError';
    this.status = status;
    this.response = response;
  }
}

const ERROR_MESSAGES = {
  400: 'Requisição inválida. Verifique os dados enviados.',
  401: 'Não autorizado. Faça login para continuar.',
  403: 'Acesso negado. Você não tem permissão para esta ação.',
  404: 'Recurso não encontrado.',
  408: 'Tempo de requisição esgotado.',
  409: 'Conflito. O recurso já existe.',
  422: 'Dados inválidos. Verifique as informações fornecidas.',
  429: 'Muitas requisições. Tente novamente mais tarde.',
  500: 'Erro interno do servidor. Tente novamente mais tarde.',
  502: 'Servidor indisponível. Tente novamente mais tarde.',
  503: 'Serviço temporariamente indisponível.',
  504: 'Tempo limite do servidor excedido.'
};

export const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return input.replace(/<[^>]*>/g, '').trim();
  }
  if (Array.isArray(input)) {
    // Preservar arrays como arrays
    return input.map(item => sanitizeInput(item));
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

const handleResponse = async (response) => {
  if (response.ok) {
    if (response.status === 204) {
      return { success: true };
    }
    return await response.json();
  }

  let errorMessage;
  let errorData;
  
  try {
    errorData = await response.json();
    errorMessage = errorData.error || errorData.message;
  } catch {
    errorMessage = ERROR_MESSAGES[response.status] || 'Erro desconhecido';
  }

  const retryAfter = response.status === 429 
    ? parseInt(response.headers.get('Retry-After') || '5', 10)
    : null;

  const error = new HTTPError(
    errorMessage || ERROR_MESSAGES[response.status] || 'Erro na requisição',
    response.status,
    { ...errorData, retryAfter }
  );

  throw error;
};

export const fetchWithTimeout = async (url, options = {}, timeout = 10000) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json; charset=UTF-8',
        ...options.headers,
      },
    });
    clearTimeout(id);
    return await handleResponse(response);
  } catch (error) {
    clearTimeout(id);
    
    if (error.name === 'AbortError') {
      throw new HTTPError('Tempo de requisição esgotado', 408);
    }
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new HTTPError('Servidor indisponível. Verifique sua conexão.', 503);
    }
    
    if (error instanceof HTTPError) {
      throw error;
    }
    
    throw new HTTPError(error.message || 'Erro desconhecido', 500);
  }
};

export const api = {
  getProducts: async () => {
    return await fetchWithTimeout(`${API_URL}/products`);
  },
  
  getProduct: async (id) => {
    const sanitizedId = parseInt(id);
    if (isNaN(sanitizedId)) {
      throw new HTTPError('ID inválido', 400);
    }
    return await fetchWithTimeout(`${API_URL}/products/${sanitizedId}`);
  },
  
  createProduct: async (product) => {
    const sanitizedProduct = sanitizeInput(product);
    return await fetchWithTimeout(`${API_URL}/products`, {
      method: 'POST',
      body: JSON.stringify(sanitizedProduct)
    });
  },
  
  updateProduct: async (id, product) => {
    const sanitizedId = parseInt(id);
    if (isNaN(sanitizedId)) {
      throw new HTTPError('ID inválido', 400);
    }
    const sanitizedProduct = sanitizeInput(product);
    return await fetchWithTimeout(`${API_URL}/products/${sanitizedId}`, {
      method: 'PUT',
      body: JSON.stringify(sanitizedProduct)
    });
  },
  
  deleteProduct: async (id) => {
    const sanitizedId = parseInt(id);
    if (isNaN(sanitizedId)) {
      throw new HTTPError('ID inválido', 400);
    }
    return await fetchWithTimeout(`${API_URL}/products/${sanitizedId}`, {
      method: 'DELETE'
    });
  },
  getOrders: async () => {
    return await fetchWithTimeout(`${API_URL}/orders`);
  },
  
  createOrder: async (order) => {
    const sanitizedOrder = sanitizeInput(order);
    return await fetchWithTimeout(`${API_URL}/orders`, {
      method: 'POST',
      body: JSON.stringify(sanitizedOrder)
    });
  },
  
  updateOrder: async (id, order) => {
    const sanitizedId = parseInt(id);
    if (isNaN(sanitizedId)) {
      throw new HTTPError('ID inválido', 400);
    }
    const sanitizedOrder = sanitizeInput(order);
    return await fetchWithTimeout(`${API_URL}/orders/${sanitizedId}`, {
      method: 'PUT',
      body: JSON.stringify(sanitizedOrder)
    });
  },

  deleteOrder: async (id) => {
    const sanitizedId = parseInt(id);
    if (isNaN(sanitizedId)) {
      throw new HTTPError('ID inválido', 400);
    }
    return await fetchWithTimeout(`${API_URL}/orders/${sanitizedId}`, {
      method: 'DELETE'
    });
  },

  getCoupons: async () => {
    return await fetchWithTimeout(`${API_URL}/coupons`);
  },

  getCoupon: async (code) => {
    const sanitizedCode = sanitizeInput(code).toUpperCase();
    return await fetchWithTimeout(`${API_URL}/coupons/${sanitizedCode}`);
  },

  createCoupon: async (coupon) => {
    const sanitizedCoupon = sanitizeInput(coupon);
    return await fetchWithTimeout(`${API_URL}/coupons`, {
      method: 'POST',
      body: JSON.stringify(sanitizedCoupon)
    });
  },

  updateCoupon: async (id, coupon) => {
    const sanitizedId = parseInt(id);
    if (isNaN(sanitizedId)) {
      throw new HTTPError('ID inválido', 400);
    }
    const sanitizedCoupon = sanitizeInput(coupon);
    return await fetchWithTimeout(`${API_URL}/coupons/${sanitizedId}`, {
      method: 'PUT',
      body: JSON.stringify(sanitizedCoupon)
    });
  },

  deleteCoupon: async (id) => {
    const sanitizedId = parseInt(id);
    if (isNaN(sanitizedId)) {
      throw new HTTPError('ID inválido', 400);
    }
    return await fetchWithTimeout(`${API_URL}/coupons/${sanitizedId}`, {
      method: 'DELETE'
    });
  }
};