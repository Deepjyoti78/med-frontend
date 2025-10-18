import React, { createContext, useContext, useState, useEffect } from "react";
import { addToCart as addToCartAPI, getCart as getCartAPI, updateCartItem, removeFromCart as removeFromCartAPI } from "./ApiService";
import { useUser } from "./UserContext";

export const Cartcontext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItem, setCartItem] = useState([]);
  const [addedToCart, setAddedToCart] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState({ show: false, productName: '', type: 'success' });
  const { isLoggedIn, handleInvalidToken } = useUser();

  // Load cart when component mounts and when user logs in
  useEffect(() => {
    if (isLoggedIn) {
      loadCart();
    } else {
      // Clear cart when user logs out
      setCartItem([]);
      setAddedToCart(new Set());
      localStorage.removeItem('cartItem');
      localStorage.removeItem('localCart');
    }
  }, [isLoggedIn]);

  // Sync cart to localStorage when cart changes (for offline capability)
  useEffect(() => {
    if (cartItem.length > 0) {
      localStorage.setItem('cartItem', JSON.stringify(cartItem));
    } else {
      localStorage.removeItem('cartItem');
      localStorage.removeItem('localCart');
    }
  }, [cartItem]);

  const loadCart = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
      if (!token) {
        console.log('🚫 No token found, user not logged in');
        setCartItem([]);
        setAddedToCart(new Set());
        localStorage.removeItem('cartItem');
        localStorage.removeItem('localCart');
        return;
      }

      console.log('🔄 Loading cart from backend...');
      const cartData = await getCartAPI();
      console.log('✅ Cart loaded from backend:', cartData);
      
      if (cartData && cartData.items && Array.isArray(cartData.items) && cartData.items.length > 0) {
        const validItems = cartData.items.filter(item => 
          item && 
          item.id && 
          item.product && 
          item.quantity && 
          item.quantity > 0
        );
        
        if (validItems.length > 0) {
          setCartItem(validItems);
          setAddedToCart(new Set(validItems.map(item => item.product?.id || item.id)));
          console.log('✅ Loaded cart from backend:', validItems.length, 'items');
        } else {
          setCartItem([]);
          setAddedToCart(new Set());
          console.log('✅ Backend cart is empty');
        }
      } else {
        setCartItem([]);
        setAddedToCart(new Set());
        console.log('✅ Backend cart is empty');
      }
    } catch (error) {
      console.error('❌ Error loading cart from backend:', error);
      
      if (error.response?.status === 401) {
        console.log('🔒 Authentication failed, user needs to login again');
        handleInvalidToken();
        setCartItem([]);
        setAddedToCart(new Set());
        localStorage.removeItem('cartItem');
        localStorage.removeItem('localCart');
        setError('Please log in to view your cart');
        return;
      }
      
      // For other backend errors, show error but don't fallback to localStorage
      console.log('⚠️ Backend unavailable, cart will be empty until connection is restored');
      setCartItem([]);
      setAddedToCart(new Set());
      setError('Unable to load cart. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (product, quantity = 1) => {
    if (addedToCart.has(product.id)) {
      return;
    }

    // Check if user is logged in
    if (!isLoggedIn) {
      setNotification({
        show: true,
        productName: 'Please login to add items to cart',
        type: 'error'
      });
      return;
    }

    // Validate input
    if (!product || !product.id) {
      setNotification({
        show: true,
        productName: 'Product not available',
        type: 'error'
      });
      return;
    }

    if (quantity <= 0) {
      setNotification({
        show: true,
        productName: 'Invalid quantity selected',
        type: 'error'
      });
      return;
    }

    try {
      setLoading(true);
      console.log('🔄 Adding product to cart via backend API...');
      
      // Call backend API to add item to cart
      const response = await addToCartAPI(product.id, quantity);
      console.log('✅ Product added to cart successfully:', response);
      
      // Refresh cart from backend to get updated data
      await loadCart();
      
      setNotification({
        show: true,
        productName: `${product.name} added to cart`,
        type: 'success'
      });
      
    } catch (error) {
      console.error('❌ Error adding product to cart:', error);
      
      if (error.response?.status === 401) {
        console.log('🔒 Authentication error during add to cart');
        handleInvalidToken();
        setNotification({
          show: true,
          productName: 'Please log in again to add items to cart',
          type: 'error'
        });
      } else {
        setNotification({
          show: true,
          productName: 'Failed to add item to cart. Please try again.',
          type: 'error'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Removing item from cart via backend API...');
      
      // Call backend API to remove item
      await removeFromCartAPI(productId);
      console.log('✅ Item removed from cart successfully');
      
      // Refresh cart from backend to get updated data
      await loadCart();
      
      setNotification({
        show: true,
        productName: 'Item removed from cart',
        type: 'success'
      });
      
    } catch (error) {
      console.error('❌ Error removing item from cart:', error);
      
      if (error.response?.status === 401) {
        console.log('🔒 Authentication error during remove from cart');
        handleInvalidToken();
      } else {
        setError('Failed to remove item from cart');
      }
    } finally {
      setLoading(false);
    }
  };

  const updateCartItemQuantity = async (productId, newQuantity) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Updating cart item quantity via backend API...');
      
      // Call backend API to update quantity
      await updateCartItem(productId, newQuantity);
      console.log('✅ Cart item quantity updated successfully');
      
      // Refresh cart from backend to get updated data
      await loadCart();
      
    } catch (error) {
      console.error('❌ Error updating cart item quantity:', error);
      
      if (error.response?.status === 401) {
        console.log('🔒 Authentication error during cart update');
        handleInvalidToken();
      } else {
        setError('Failed to update cart item');
      }
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Clearing cart via backend API...');
      
      // Remove all items from cart
      for (const item of cartItem) {
        await removeFromCartAPI(item.product?.id || item.id);
      }
      
      console.log('✅ Cart cleared successfully');
      
      // Clear local state
      setCartItem([]);
      setAddedToCart(new Set());
      localStorage.removeItem('cartItem');
      localStorage.removeItem('localCart');
      
    } catch (error) {
      console.error('❌ Error clearing cart:', error);
      
      if (error.response?.status === 401) {
        console.log('🔒 Authentication error during cart clear');
        handleInvalidToken();
      } else {
        setError('Failed to clear cart');
      }
    } finally {
      setLoading(false);
    }
  };

  const getTotalPrice = () => {
    return cartItem.reduce((total, item) => {
      const price = item.product?.price || item.price || 0;
      const quantity = item.quantity || 1;
      return total + (price * quantity);
    }, 0);
  };

  const getTotalItems = () => {
    return cartItem.reduce((total, item) => total + (item.quantity || 1), 0);
  };

  const hideNotification = () => {
    setNotification(prev => ({ ...prev, show: false }));
  };

  const contextValue = {
    cartItem,
    addedToCart,
    loading,
    error,
    notification,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
    loadCart,
    getTotalPrice,
    getTotalItems,
    hideNotification,
    setError
  };

  return (
    <Cartcontext.Provider value={contextValue}>
      {children}
    </Cartcontext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(Cartcontext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
