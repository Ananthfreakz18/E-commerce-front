import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadCart();
    } else {
      setCart(null);
    }
  }, [user]);

  const loadCart = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const response = await axios.get('https://e-commerce-lsnp.onrender.com/api/cart');
      setCart(response.data);
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    if (!user) {
      throw new Error('Please login to add items to cart');
    }

    try {
      const response = await axios.post('https://e-commerce-lsnp.onrender.com/api/cart', {
        productId,
        quantity
      });
      setCart(response.data);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add item to cart';
      throw new Error(message);
    }
  };

  const updateCartItem = async (itemId, quantity) => {
    try {
      const response = await axios.put(`https://e-commerce-lsnp.onrender.com/api/cart/${itemId}`, { quantity });
      setCart(response.data);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update cart';
      throw new Error(message);
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const response = await axios.delete(`https://e-commerce-lsnp.onrender.com/api/cart/${itemId}`);
      setCart(response.data);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove item';
      throw new Error(message);
    }
  };

  const clearCart = async () => {
    try {
      await axios.delete('https://e-commerce-lsnp.onrender.com/api/cart');
      setCart(null);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to clear cart';
      throw new Error(message);
    }
  };

  const getCartItemsCount = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((total, item) => total + item.quantity, 0);
  };

  const value = {
    cart,
    loading,
    loadCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getCartItemsCount
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
