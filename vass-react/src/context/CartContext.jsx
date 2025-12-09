import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { cartService } from '../services/cartService';
import { api } from '../services/api';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart deve ser usado dentro de CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });
  const [loading, setLoading] = useState(false);
  const lastUserIdRef = useRef(null);
  const cartRef = useRef(cart);
  
  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  const getCartKey = useCallback((userId) => {
    return userId ? `cart_${userId}` : 'cart';
  }, []);

  const saveCartToLocalStorage = useCallback((cartData, userId = null) => {
    const key = getCartKey(userId);
    localStorage.setItem(key, JSON.stringify(cartData));
  }, [getCartKey]);

  const loadCartFromLocalStorage = useCallback((userId = null) => {
    const key = getCartKey(userId);
    const savedCart = localStorage.getItem(key);
    if (!savedCart) return [];
    
    const parsed = JSON.parse(savedCart);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && typeof parsed === 'object') return parsed;
    return [];
  }, [getCartKey]);

  const convertCartObjectToArray = useCallback(async (cartObject) => {
    if (!cartObject || typeof cartObject !== 'object' || Array.isArray(cartObject)) {
      return Array.isArray(cartObject) ? cartObject : [];
    }

    const productIds = Object.keys(cartObject).map(id => parseInt(id)).filter(id => !isNaN(id));
    if (productIds.length === 0) return [];

    try {
      const allProducts = await api.getProducts();
      const cartArray = [];

      for (const productId of productIds) {
        const product = allProducts.find(p => p.id === productId);
        if (product) {
          cartArray.push({
            ...product,
            quantity: cartObject[productId] || 1
          });
        }
      }

      return cartArray;
    } catch (error) {
      console.error('Erro ao buscar produtos do carrinho:', error);
      return [];
    }
  }, []);

  const convertCartArrayToObject = useCallback((cartArray) => {
    if (!Array.isArray(cartArray)) return {};
    
    const cartObject = {};
    cartArray.forEach(item => {
      if (item && item.id) {
        cartObject[item.id] = item.quantity || 1;
      }
    });
    return cartObject;
  }, []);

  const loadCart = useCallback(async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const serverCartObject = await cartService.getCart(user.id);
      
      if (serverCartObject && Object.keys(serverCartObject).length > 0) {
        const cartArray = await convertCartObjectToArray(serverCartObject);
        setCart(cartArray);
        saveCartToLocalStorage(cartArray, user.id);
      } else {
        const localCart = loadCartFromLocalStorage(user.id);
        if (Array.isArray(localCart) && localCart.length > 0) {
          setCart(localCart);
          const cartObject = convertCartArrayToObject(localCart);
          await cartService.saveCart(user.id, cartObject);
        } else {
          setCart([]);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar carrinho:', error);
      const localCart = loadCartFromLocalStorage(user.id);
      setCart(Array.isArray(localCart) && localCart.length > 0 ? localCart : []);
    } finally {
      setLoading(false);
    }
  }, [user?.id, saveCartToLocalStorage, loadCartFromLocalStorage, convertCartObjectToArray, convertCartArrayToObject]);

  useEffect(() => {
    if (isAuthenticated() && user?.id) {
      if (lastUserIdRef.current && lastUserIdRef.current !== user.id) {
        saveCartToLocalStorage(cartRef.current, lastUserIdRef.current);
      }
      lastUserIdRef.current = user.id;
      loadCart();
    } else {
      if (lastUserIdRef.current) {
        saveCartToLocalStorage(cartRef.current, lastUserIdRef.current);
      }
      const savedCart = loadCartFromLocalStorage();
      setCart(savedCart);
      lastUserIdRef.current = null;
    }
  }, [user?.id, loadCart, saveCartToLocalStorage, loadCartFromLocalStorage]);

  const saveCartToServer = useCallback(async (cartArray) => {
    if (!user?.id) return;

    try {
      const cartObject = convertCartArrayToObject(cartArray);
      await cartService.saveCart(user.id, cartObject);
    } catch (error) {
      console.error('Erro ao salvar carrinho:', error);
      saveCartToLocalStorage(cartArray, user.id);
    }
  }, [user?.id, saveCartToLocalStorage, convertCartArrayToObject]);

  useEffect(() => {
    if (isAuthenticated() && user?.id) {
      saveCartToServer(cart);
      saveCartToLocalStorage(cart, user.id);
    } else {
      saveCartToLocalStorage(cart);
    }
  }, [cart, user?.id, isAuthenticated, saveCartToServer, saveCartToLocalStorage]);

  const addToCart = (product, quantity = 1) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { ...product, quantity }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = async () => {
    if (isAuthenticated() && user?.id) {
      try {
        await cartService.clearCart(user.id);
      } catch (error) {
        console.error('Erro ao limpar carrinho:', error);
      }
      localStorage.removeItem(getCartKey(user.id));
    } else {
      localStorage.removeItem('cart');
    }
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  };

  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartCount,
    loading
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};