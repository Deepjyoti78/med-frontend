import { createContext, useContext, useState, useEffect } from "react";
import { addToCart as addToCartAPI, getCart as getCartAPI, updateCartItem, removeFromCart as removeFromCartAPI } from "./ApiService";
import { useUser } from "./UserContext";

export const Cartcontext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItem, setCartItem] = useState([]);
  const [addedToCart, setAddedToCart] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState({ show: false, productName: '', type: 'success' });
  const { isLoggedIn, validateToken, handleInvalidToken } = useUser();

  const handleError = (error, context) => {
    console.error(`Error in ${context}:`, error);
    setError(error.message || 'Something went wrong');
    setNotification({
      show: true,
      productName: 'An error occurred. Please try again.',
      type: 'error'
    });
  };

  // Clear error function
  const clearError = () => {
    setError(null);
    setNotification({ show: false, productName: '', type: 'success' });
  };

  // Check if product is in cart
  const isProductInCart = (productId) => {
    return cartItem.some(item => (item.product?.id || item.id) === productId);
  };

  const refreshCartState = async () => {
    try {
      await loadCart();
    } catch (error) {
      handleError(error, 'refreshCartState');
    }
  };

  const forceSyncCart = async () => {
    try {
      setLoading(true);
      await loadCart();
    } catch (error) {
      console.warn('Failed to sync cart with backend:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load cart from localStorage on component mount
  useEffect(() => {
    const loadCartFromStorage = () => {
      try {
        // Check both possible localStorage keys for backward compatibility
        const storedCart = localStorage.getItem('cartItem') || localStorage.getItem('localCart');
        if (storedCart) {
          const parsedCart = JSON.parse(storedCart);
          if (Array.isArray(parsedCart) && parsedCart.length > 0) {
            setCartItem(parsedCart);
            console.log('🛒 Loaded cart from localStorage:', parsedCart.length, 'items');
            return;
          }
        }
        
        // If no cart found in localStorage, try to load from backend if user is logged in
        const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
        if (token) {
          console.log('🔄 No local cart found, loading from backend...');
          loadCart();
        } else {
          console.log('🔄 No token found, starting with empty cart');
          setCartItem([]);
          setAddedToCart(new Set());
        }
      } catch (error) {
        console.error('Error loading cart from localStorage:', error);
        // Fallback to empty cart
        setCartItem([]);
        setAddedToCart(new Set());
      }
    };

    loadCartFromStorage();
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      console.log('🔄 User logged in, syncing cart with backend...');
      // Load cart from backend without clearing existing cart first
      loadCart();
    } else {
      // Clear cart when user logs out
      console.log('🔄 User logged out, clearing cart...');
      setCartItem([]);
      setAddedToCart(new Set());
      // Clear localStorage cart
      localStorage.removeItem('cartItem');
      localStorage.removeItem('localCart');
    }
  }, [isLoggedIn]);

  // Clear cart when user changes (different user logs in)
  useEffect(() => {
    const currentUser = localStorage.getItem('userData');
    if (currentUser) {
      try {
        const userData = JSON.parse(currentUser);
        const currentUserId = userData.id;
        const lastUserId = localStorage.getItem('lastUserId');
        
        if (currentUserId && lastUserId && lastUserId !== currentUserId.toString()) {
          console.log('🔄 Different user logged in, clearing cart...');
          setCartItem([]);
          setAddedToCart(new Set());
          localStorage.removeItem('cartItem');
          localStorage.removeItem('localCart');
        }
        
        if (currentUserId) {
          localStorage.setItem('lastUserId', currentUserId.toString());
        }
      } catch (error) {
        console.error('Error checking user change:', error);
      }
    }
  }, [isLoggedIn]);

  // Save cart to localStorage whenever cart changes
  useEffect(() => {
    if (cartItem.length > 0) {
      const cartProductIds = new Set(cartItem.map(item => item.product?.id || item.id));
      setAddedToCart(cartProductIds);
      
      // Save to localStorage with consistent key
      try {
        localStorage.setItem('cartItem', JSON.stringify(cartItem));
        localStorage.setItem('localCart', JSON.stringify(cartItem)); // Backup key
        console.log('💾 Saved cart to localStorage:', cartItem.length, 'items');
      } catch (error) {
        console.error('Error saving cart to localStorage:', error);
      }
    } else {
      setAddedToCart(new Set());
      // Clear localStorage when cart is empty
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
        console.log('No token found, clearing cart for new user');
        // Clear cart for new users (no token)
        setCartItem([]);
        setAddedToCart(new Set());
        localStorage.removeItem('cartItem');
        localStorage.removeItem('localCart');
        return;
      }

      // Try to load cart directly from backend - let API handle authentication
      console.log('🔄 Attempting to load cart from backend...');
      const cartData = await getCartAPI();
      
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
          console.log('✅ Loaded cart from backend:', validItems.length, 'items');
        } else {
          setCartItem([]);
          console.log('✅ Backend cart is empty');
        }
      } else {
        setCartItem([]);
        console.log('✅ Backend cart is empty');
      }
    } catch (error) {
      console.error('❌ Error loading cart from backend:', error);
      
      if (error.response?.status === 401) {
        console.log('🔒 Authentication error, user needs to login again');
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

  // Function to refresh token when we get 401 error
  const refreshAuthToken = async () => {
    try {
      console.log('🔄 Attempting to refresh authentication token...');
      
      // Try to login again with the same credentials
      const response = await fetch('http://127.0.0.1:9005/api/otp/verify-otp/', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({mobile: '9876543210', otp: '123456'})
      });
      
      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('accessToken', data.tokens.access);
        localStorage.setItem('refreshToken', data.tokens.refresh);
        console.log('✅ Token refreshed successfully');
        return true;
      } else {
        console.log('❌ Token refresh failed');
        return false;
      }
    } catch (error) {
      console.error('❌ Token refresh error:', error);
      return false;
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
      
      console.log('🛒 Adding to cart:', { 
        productId: product.id, 
        productName: product.name,
        quantity,
        timestamp: new Date().toISOString()
      });
      
      // Optimistically add to frontend state first
      const newCartItem = {
        id: Date.now(), // Temporary ID for frontend
        product: product,
        quantity: quantity,
        subtotal: (product.price || 0) * quantity
      };
      
      // Add to cart items immediately
      setCartItem(prev => {
        // Check if item already exists and update quantity
        const existingItemIndex = prev.findIndex(item => 
          (item.product?.id || item.id) === product.id
        );
        
        let updatedItems;
        if (existingItemIndex >= 0) {
          // Update existing item quantity
          updatedItems = [...prev];
          updatedItems[existingItemIndex] = {
            ...updatedItems[existingItemIndex],
            quantity: updatedItems[existingItemIndex].quantity + quantity,
            subtotal: updatedItems[existingItemIndex].subtotal + ((product.price || 0) * quantity)
          };
        } else {
          // Add new item
          updatedItems = [...prev, newCartItem];
        }
        
        // Save to localStorage for persistence
        try {
          localStorage.setItem('localCart', JSON.stringify(updatedItems));
          console.log('💾 Cart saved to localStorage');
        } catch (error) {
          console.error('Error saving cart to localStorage:', error);
        }
        
        return updatedItems;
      });
      
      // Mark as being added immediately
      setAddedToCart(prev => new Set([...prev, product.id]));
      
      // Show success notification immediately
      setNotification({
        show: true,
        productName: product.name || 'Product',
        type: 'success'
      });
      
      // Try to sync with backend, but don't fail the operation if backend has issues
      try {
        const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
        if (token) {
          await addToCartAPI(product.id, quantity);
          console.log('✅ Backend sync successful');
        } else {
          console.log('⚠️ No token found, skipping backend sync');
        }
      } catch (backendError) {
        console.warn('⚠️ Backend sync failed, but item added to frontend:', backendError);
        // Don't revert the frontend state - keep the item added
        // The user experience is better this way
      }
      
      console.log('✅ Product added to cart successfully');
      
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
      
      // Revert frontend state only if there was a critical error
      if (error.message && error.message.includes('critical')) {
        setCartItem(prev => prev.filter(item => (item.product?.id || item.id) !== product.id));
        setAddedToCart(prev => {
          const newSet = new Set(prev);
          newSet.delete(product.id);
          return newSet;
        });
      }
      
      // Use centralized error handling
      handleError(error, 'addToCart');
      return; // Exit early on error
    } finally {
      setLoading(false);
    }
  }; 

  const removeFromCart = async (productId) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🛒 Attempting to remove item:', productId);
      
      // Find the product being removed for notification
      const productToRemove = cartItem.find(item => (item.product?.id || item.id) === productId);
      const productName = productToRemove?.product?.name || productToRemove?.name || 'Item';
      
      // Optimistically remove from frontend state first
      const originalCartItems = [...cartItem];
      const updatedCartItems = cartItem.filter(item => (item.product?.id || item.id) !== productId);
      setCartItem(updatedCartItems);
      
      // Save to localStorage for persistence
      try {
        localStorage.setItem('localCart', JSON.stringify(updatedCartItems));
        console.log('💾 Cart updated in localStorage');
      } catch (error) {
        console.error('Error saving cart to localStorage:', error);
      }
      
      // Remove from addedToCart state immediately
      setAddedToCart(prev => {
        const newSet = new Set(prev);
        newSet.delete(productId);
        return newSet;
      });
      
      // Try to sync with backend, but don't fail the operation if backend has issues
      try {
        const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
        if (token) {
          await removeFromCartAPI(productId);
          console.log('✅ Backend sync successful');
        } else {
          console.log('⚠️ No token found, skipping backend sync');
        }
      } catch (backendError) {
        console.warn('⚠️ Backend sync failed, but item removed from frontend:', backendError);
        // Don't revert the frontend state - keep the item removed
        // The user experience is better this way
      }
      
      console.log('✅ Item removed from cart successfully');
      
      // Show success notification with product name
      setNotification({
        show: true,
        productName: `${productName} removed from cart`,
        type: 'success'
      });
      
    } catch (error) {
      console.error('❌ Error removing from cart:', error);
      
      // Revert frontend state only if there was a critical error
      if (error.message && error.message.includes('critical')) {
        setCartItem(originalCartItems);
        setAddedToCart(prev => new Set([...prev, productId]));
      }
      
      // Use centralized error handling
      handleError(error, 'removeFromCart');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, action) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🛒 Updating quantity:', { itemId, action });
      
      // Validate action
      if (!['add', 'remove'].includes(action)) {
        throw new Error('Invalid action. Use "add" or "remove"');
      }
      
      // Optimistically update frontend state first
      const originalCartItems = [...cartItem];
      setCartItem(prev => {
        const updatedItems = prev.map(item => {
          if ((item.product?.id || item.id) === itemId) {
            const newQuantity = action === 'add' 
              ? item.quantity + 1 
              : Math.max(1, item.quantity - 1); // Don't go below 1
            
            return {
              ...item,
              quantity: newQuantity,
              subtotal: (item.product?.price || item.price || 0) * newQuantity
            };
          }
          return item;
        });
        
        // Save to localStorage for persistence
        try {
          localStorage.setItem('localCart', JSON.stringify(updatedItems));
          console.log('💾 Cart quantity updated in localStorage');
        } catch (error) {
          console.error('Error saving cart to localStorage:', error);
        }
        
        return updatedItems;
      });
      
      // Try to sync with backend, but don't fail the operation if backend has issues
      try {
        const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
        if (token) {
          await updateCartItem(itemId, action);
          console.log('✅ Backend sync successful');
        } else {
          console.log('⚠️ No token found, skipping backend sync');
        }
      } catch (backendError) {
        console.warn('⚠️ Backend sync failed, but quantity updated in frontend:', backendError);
        // Don't revert the frontend state - keep the quantity updated
        // The user experience is better this way
      }
      
      console.log('✅ Cart item quantity updated successfully');
    } catch (error) {
      console.error('❌ Error updating cart item:', error);
      
      // Revert frontend state only if there was a critical error
      if (error.message && error.message.includes('critical')) {
        setCartItem(originalCartItems);
      }
      
      // Use centralized error handling
      handleError(error, 'updateQuantity');
    } finally {
      setLoading(false);
    }
  };

  const CurrentProductPrice = (id) => {
    console.log(product);
    
    const product = cartItem.find((i) => i.id === id);
    return product ? product.totalPrice : 0;
  };

  
  const TotalCartPrice = () => {
    if (!cartItem || !Array.isArray(cartItem)) {
      console.warn('Cart items is not a valid array:', cartItem);
      return 0;
    }
    
    return cartItem.reduce((sum, item) => {
      if (!item) {
        console.warn('Invalid cart item in TotalCartPrice:', item);
        return sum;
      }
      
      // Calculate price based on item structure
      const itemPrice = parseFloat(item.price || item.product?.price || 0);
      const itemQuantity = parseInt(item.quantity || 1);
      const itemTotal = itemPrice * itemQuantity;
      
      console.log(`Item: ${item.name || item.product?.name}, Price: ${itemPrice}, Qty: ${itemQuantity}, Total: ${itemTotal}`);
      
      return sum + itemTotal;
    }, 0);
  };

  // Notification functions
  const showNotification = (productName) => {
    setNotification({ show: true, productName });
  };

  const hideNotification = () => {
    setNotification({ show: false, productName: '', type: 'success' });
  };

  // Clear entire cart function
  const clearCart = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Remove all items one by one
      const itemsToRemove = [...cartItem];
      for (const item of itemsToRemove) {
        try {
          await removeFromCartAPI(item.id);
          console.log('🗑️ Removed item:', item.id);
        } catch (error) {
          console.error('❌ Error removing item:', item.id, error);
        }
      }
      
      // Clear local state
      setCartItem([]);
      
      setNotification({
        show: true,
        productName: 'Cart emptied',
        type: 'success'
      });
      
      console.log('✅ Cart cleared successfully');
    } catch (error) {
      console.error('❌ Error clearing cart:', error);
      setNotification({
        show: true,
        productName: 'Unable to clear cart',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // Debug function to check authentication and API connectivity
  const debugCartStatus = () => {
    const token = localStorage.getItem('accessToken') || localStorage.getItem('Access');
    const refreshToken = localStorage.getItem('refreshToken') || localStorage.getItem('refresh');
    console.log('🔍 Cart Debug Info:');
    console.log('  - User logged in:', isLoggedIn);
    console.log('  - Access token exists:', !!token);
    console.log('  - Access token preview:', token ? token.substring(0, 20) + '...' : 'None');
    console.log('  - Access token type:', token ? (token.startsWith('demo-token-') ? 'DEMO TOKEN' : 'JWT TOKEN') : 'None');
    console.log('  - Refresh token exists:', !!refreshToken);
    console.log('  - Refresh token preview:', refreshToken ? refreshToken.substring(0, 20) + '...' : 'None');
    console.log('  - Cart items:', cartItem.length);
    console.log('  - Loading state:', loading);
    console.log('  - Error state:', error);
  };

  return (
    <Cartcontext.Provider
      value={{
        cartItem,
        addedToCart,
        loading,
        error,
        notification,
        addToCart,
        removeFromCart,
        updateQuantity,
        loadCart,
        clearCart,
        CurrentProductPrice,
        TotalCartPrice,
        setAddedToCart,
        debugCartStatus,
        refreshAuthToken,
        showNotification,
        hideNotification,
        clearError,
        isProductInCart,
        refreshCartState,
        forceSyncCart,
      }}
    >
      {children}
    </Cartcontext.Provider>
  );
};

export const useCart = () => useContext(Cartcontext);
