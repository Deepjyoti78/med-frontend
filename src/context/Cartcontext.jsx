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
  const { isLoggedIn } = useUser();

  // Load cart when component mounts and when user logs in
  useEffect(() => {
    const loadCartWithTimeout = async () => {
      if (isLoggedIn) {
        try {
          console.log('🔄 CartContext: Loading cart...');
          await loadCart();
          console.log('✅ CartContext: Cart loaded successfully');
        } catch (error) {
          console.error('❌ CartContext: Error loading cart:', error);
          // Don't leave in loading state if backend fails
          setLoading(false);
        }
      } else {
        // Clear cart when user logs out
        setCartItem([]);
        setAddedToCart(new Set());
        localStorage.removeItem('cartItem');
        localStorage.removeItem('localCart');
        localStorage.setItem('cartCleared', 'true');
      }
    };
    
    loadCartWithTimeout();
  }, [isLoggedIn]);

  // Additional effect to ensure cart persistence on page refresh
  useEffect(() => {
    const checkCartPersistence = () => {
      // Check if cart was intentionally cleared (e.g., after order placement)
      const cartCleared = localStorage.getItem('cartCleared');
      if (cartCleared === 'true') {
        console.log('🚫 Cart was intentionally cleared, not restoring from localStorage');
        localStorage.removeItem('cartCleared');
        return;
      }
      
      const localCart = localStorage.getItem('cartItem') || localStorage.getItem('localCart');
      if (localCart && cartItem.length === 0) {
        try {
          const parsedCart = JSON.parse(localCart);
          if (Array.isArray(parsedCart) && parsedCart.length > 0) {
            console.log('🔄 Restoring cart from localStorage on page refresh:', parsedCart.length, 'items');
            setCartItem(parsedCart);
            setAddedToCart(new Set(parsedCart.map(item => item.product?.id || item.id)));
          }
        } catch (error) {
          console.warn('⚠️ Error restoring cart from localStorage:', error);
        }
      }
    };

    // Check immediately
    checkCartPersistence();
    
    // Also check after a short delay to catch any race conditions
    const timeoutId = setTimeout(checkCartPersistence, 100);
    
    return () => clearTimeout(timeoutId);
  }, []); // Run only on mount

  // Don't auto-validate tokens on every cart operation
  // Only validate when explicitly needed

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

      // ALWAYS check localStorage first for better persistence
      console.log('🔍 Checking localStorage for cart data...');
      const localCart = localStorage.getItem('cartItem') || localStorage.getItem('localCart');
      if (localCart) {
        try {
          const parsedCart = JSON.parse(localCart);
          if (Array.isArray(parsedCart) && parsedCart.length > 0) {
            setCartItem(parsedCart);
            setAddedToCart(new Set(parsedCart.map(item => item.product?.id || item.id)));
            console.log('✅ Loaded cart from localStorage:', parsedCart.length, 'items');
            setLoading(false);
            
            // Check if cart was modified locally (items removed)
            const cartModifiedLocally = localStorage.getItem('cartModifiedLocally');
            const cartModifiedTimestamp = localStorage.getItem('cartModifiedTimestamp');
            
            // Clear the flag if it's older than 5 minutes (300000 ms)
            if (cartModifiedTimestamp) {
              const timeDiff = Date.now() - parseInt(cartModifiedTimestamp);
              if (timeDiff > 300000) { // 5 minutes
                localStorage.removeItem('cartModifiedLocally');
                localStorage.removeItem('cartModifiedTimestamp');
                console.log('🕐 Cart modification flag expired, allowing backend sync');
              }
            }
            
            // Try to sync with backend in background (non-blocking)
            // But prioritize localStorage data over backend data to prevent removed items from reappearing
            try {
              console.log('🔄 Syncing cart with backend in background...');
              const cartData = await getCartAPI();
              if (cartData && cartData.items && Array.isArray(cartData.items) && cartData.items.length > 0) {
                const validItems = cartData.items.filter(item => 
                  item && 
                  item.id && 
                  item.product && 
                  item.quantity && 
                  item.quantity > 0
                );
                
                // If cart was modified locally, don't overwrite with backend data
                if (cartModifiedLocally === 'true') {
                  console.log('🚫 Cart was modified locally, keeping localStorage data to prevent removed items from reappearing');
                  // Don't clear the flag immediately - let it persist for a few page loads
                  // The flag will be cleared when items are added back to cart
                  return; // Exit early to prevent any backend overwrite
                } else if (validItems.length > parsedCart.length) {
                  // Only sync if backend has MORE items than localStorage (user added items on another device)
                  console.log('📱 Backend has more items, syncing from backend');
                  setCartItem(validItems);
                  setAddedToCart(new Set(validItems.map(item => item.product?.id || item.id)));
                  localStorage.setItem('cartItem', JSON.stringify(validItems));
                  localStorage.setItem('localCart', JSON.stringify(validItems));
                  console.log('✅ Cart synced with backend:', validItems.length, 'items');
                } else {
                  console.log('💾 Keeping localStorage data (no significant changes from backend)');
                }
              }
            } catch (syncError) {
              // Don't log 500 errors as they're expected when backend is not available
              if (syncError.response?.status !== 500) {
                console.log('⚠️ Background sync failed, keeping localStorage data:', syncError.message);
              }
            }
            
            return;
          }
        } catch (localError) {
          console.warn('⚠️ Error parsing local cart, trying backend...');
        }
      }

      // Check if cart was modified locally before loading from backend
      const cartModifiedLocally = localStorage.getItem('cartModifiedLocally');
      if (cartModifiedLocally === 'true') {
        console.log('🚫 Cart was modified locally, skipping backend load to prevent overwrite');
        setCartItem([]);
        setAddedToCart(new Set());
        setLoading(false);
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
          // Backend cart is empty, check localStorage
          const localCart = localStorage.getItem('cartItem') || localStorage.getItem('localCart');
          if (localCart) {
            try {
              const parsedCart = JSON.parse(localCart);
              if (Array.isArray(parsedCart) && parsedCart.length > 0) {
                setCartItem(parsedCart);
                setAddedToCart(new Set(parsedCart.map(item => item.product?.id || item.id)));
                console.log('✅ Loaded cart from localStorage fallback:', parsedCart.length, 'items');
              } else {
                setCartItem([]);
                setAddedToCart(new Set());
                console.log('📝 No local cart found');
              }
            } catch (localError) {
              console.warn('⚠️ Error parsing local cart, using empty cart');
              setCartItem([]);
              setAddedToCart(new Set());
            }
          } else {
            setCartItem([]);
            setAddedToCart(new Set());
            console.log('📝 No local cart found');
          }
        }
      } else {
        // Backend returned empty or error, check localStorage
        const localCart = localStorage.getItem('cartItem') || localStorage.getItem('localCart');
        if (localCart) {
          try {
            const parsedCart = JSON.parse(localCart);
            if (Array.isArray(parsedCart) && parsedCart.length > 0) {
              setCartItem(parsedCart);
              setAddedToCart(new Set(parsedCart.map(item => item.product?.id || item.id)));
              console.log('✅ Loaded cart from localStorage fallback:', parsedCart.length, 'items');
            } else {
              setCartItem([]);
              setAddedToCart(new Set());
              console.log('📝 No local cart found');
            }
          } catch (localError) {
            console.warn('⚠️ Error parsing local cart, using empty cart');
            setCartItem([]);
            setAddedToCart(new Set());
          }
        } else {
          setCartItem([]);
          setAddedToCart(new Set());
          console.log('📝 No local cart found');
        }
      }
    } catch (error) {
      // Don't log 500 errors as they're expected when backend is not available
      if (error.response?.status !== 500) {
        console.error('❌ Error loading cart from backend:', error);
      }
      
      if (error.response?.status === 401) {
        console.log('🔒 Authentication failed, user needs to login again');
        // Don't immediately logout, just show error and let user decide
        setError('Please log in to view your cart');
        setCartItem([]);
        setAddedToCart(new Set());
        return;
      }
      
      // For other backend errors, show error but don't fallback to localStorage
      if (error.response?.status !== 500) {
        console.log('⚠️ Backend unavailable, cart will be empty until connection is restored');
        setError('Unable to load cart. Please check your connection and try again.');
      }
      setCartItem([]);
      setAddedToCart(new Set());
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
      
      if (response.success !== false) {
        // Backend success
        console.log('✅ Product added to cart successfully:', response);
        
        // Add to local cart immediately for better persistence
        const existingItemIndex = cartItem.findIndex(item => 
          (item.product?.id || item.id) === product.id
        );
        
        let updatedCartItems;
        if (existingItemIndex >= 0) {
          // Update existing item
          updatedCartItems = [...cartItem];
          updatedCartItems[existingItemIndex] = {
            ...updatedCartItems[existingItemIndex],
            quantity: updatedCartItems[existingItemIndex].quantity + quantity
          };
        } else {
          // Add new item
          const newItem = {
            id: `backend_${Date.now()}`,
            product: product,
            quantity: quantity,
            created_at: new Date().toISOString()
          };
          updatedCartItems = [...cartItem, newItem];
        }
        
        setCartItem(updatedCartItems);
        setAddedToCart(prev => new Set([...prev, product.id]));
        
        // Save to localStorage immediately
        try {
          localStorage.setItem('cartItem', JSON.stringify(updatedCartItems));
          localStorage.setItem('localCart', JSON.stringify(updatedCartItems));
          // Clear the local modification flag since we're adding items
          localStorage.removeItem('cartModifiedLocally');
          console.log('💾 Cart saved to localStorage after backend success');
        } catch (storageError) {
          console.error('❌ Error saving cart to localStorage:', storageError);
        }
        
        setNotification({
          show: true,
          productName: `${product.name} added to cart`,
          type: 'success'
        });
      } else {
        // Backend unavailable, add to local cart
        console.log('📡 Backend unavailable, adding to local cart');
        
        // Check if item already exists
        const existingItemIndex = cartItem.findIndex(item => 
          (item.product?.id || item.id) === product.id
        );
        
        let updatedCartItems;
        if (existingItemIndex >= 0) {
          // Update existing item
          updatedCartItems = [...cartItem];
          updatedCartItems[existingItemIndex] = {
            ...updatedCartItems[existingItemIndex],
            quantity: updatedCartItems[existingItemIndex].quantity + quantity
          };
        } else {
          // Add new item
          const newItem = {
            id: `local_${Date.now()}`,
            product: product,
            quantity: quantity,
            created_at: new Date().toISOString()
          };
          updatedCartItems = [...cartItem, newItem];
        }
        
        setCartItem(updatedCartItems);
        setAddedToCart(prev => new Set([...prev, product.id]));
        
        // Save to localStorage immediately
        try {
          localStorage.setItem('cartItem', JSON.stringify(updatedCartItems));
          localStorage.setItem('localCart', JSON.stringify(updatedCartItems));
          // Clear the local modification flag since we're adding items
          localStorage.removeItem('cartModifiedLocally');
          console.log('💾 Cart saved to localStorage (offline mode)');
        } catch (storageError) {
          console.error('❌ Error saving cart to localStorage:', storageError);
        }
        
        setNotification({
          show: true,
          productName: `${product.name} added to cart (offline)`,
          type: 'success'
        });
      }
      
    } catch (error) {
      console.error('❌ Error adding product to cart:', error);
      
      if (error.response?.status === 401) {
        console.log('🔒 Authentication error during add to cart');
        setNotification({
          show: true,
          productName: 'Please log in to add items to cart',
          type: 'error'
        });
      } else {
        // Fallback to local cart on any error
        console.log('📡 API error, adding to local cart as fallback');
        
        const newItem = {
          id: `local_${Date.now()}`,
          product: product,
          quantity: quantity,
          created_at: new Date().toISOString()
        };
        
        const updatedCartItems = [...cartItem, newItem];
        setCartItem(updatedCartItems);
        setAddedToCart(prev => new Set([...prev, product.id]));
        
        // Save to localStorage
        try {
          localStorage.setItem('cartItem', JSON.stringify(updatedCartItems));
          localStorage.setItem('localCart', JSON.stringify(updatedCartItems));
          // Clear the local modification flag since we're adding items
          localStorage.removeItem('cartModifiedLocally');
          console.log('💾 Cart saved to localStorage');
        } catch (localError) {
          console.error('❌ Error saving to localStorage:', localError);
        }
        
        setNotification({
          show: true,
          productName: `${product.name} added to cart (offline)`,
          type: 'success'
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
      
      console.log('🗑️ removeFromCart called:', { productId, cartItemLength: cartItem.length });
      console.log('Available items:', cartItem.map(i => ({ id: i.id, productId: i.product?.id })));
      
      // Optimistically remove from frontend state first
      const updatedCartItems = cartItem.filter(item => (item.product?.id || item.id) !== productId);
      setCartItem(updatedCartItems);
      
      // Update localStorage immediately
      try {
        localStorage.setItem('cartItem', JSON.stringify(updatedCartItems));
        localStorage.setItem('localCart', JSON.stringify(updatedCartItems));
        // Set a flag to indicate local changes were made
        localStorage.setItem('cartModifiedLocally', 'true');
        // Set a timestamp for when the modification was made
        localStorage.setItem('cartModifiedTimestamp', Date.now().toString());
        console.log('💾 Cart updated in localStorage');
      } catch (localError) {
        console.error('❌ Error saving to localStorage:', localError);
      }
      
      // Try to sync with backend, but don't fail if backend has issues
      try {
        const response = await removeFromCartAPI(productId);
        if (response.success) {
          console.log('✅ Backend sync successful:', response.message);
        } else {
          console.log('📡 Backend sync failed, but item removed from frontend');
        }
        
        // Don't refresh cart from backend since we're using localStorage-only approach
        // The frontend state is already updated
      } catch (backendError) {
        console.log('📡 Backend sync failed, but item removed from frontend');
        // Don't revert the frontend state - keep the item removed
        // The user experience is better this way
      }
      
      setNotification({
        show: true,
        productName: 'Item removed from cart',
        type: 'success'
      });
      
    } catch (error) {
      console.error('❌ Error removing item from cart:', error);
      setError('Failed to remove item from cart');
    } finally {
      setLoading(false);
    }
  };

  const updateCartItemQuantity = async (productId, newQuantity) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Updating cart item quantity...', { productId, newQuantity });
      
      // Optimistically update frontend state first
      const updatedCartItems = cartItem.map(item => {
        if ((item.product?.id || item.id) === productId) {
          return { ...item, quantity: newQuantity };
        }
        return item;
      });
      setCartItem(updatedCartItems);
      
      // Update localStorage immediately
      try {
        localStorage.setItem('cartItem', JSON.stringify(updatedCartItems));
        localStorage.setItem('localCart', JSON.stringify(updatedCartItems));
        console.log('💾 Cart updated in localStorage');
      } catch (localError) {
        console.error('❌ Error saving to localStorage:', localError);
      }
      
      // Try to sync with backend, but don't fail if backend has issues
      try {
        const response = await updateCartItem(productId, newQuantity);
        if (response.success) {
          console.log('✅ Backend sync successful:', response.message);
        } else {
          console.log('📡 Backend sync failed, but quantity updated in frontend');
        }
        
        // Don't refresh cart from backend since we're using localStorage-only approach
        // The frontend state is already updated
      } catch (backendError) {
        console.log('📡 Backend sync failed, but quantity updated in frontend');
        // Don't revert the frontend state - keep the quantity updated
        // The user experience is better this way
      }
      
      setNotification({
        show: true,
        productName: 'Quantity updated',
        type: 'success'
      });
      
    } catch (error) {
      console.error('❌ Error updating cart item quantity:', error);
      setError('Failed to update cart item');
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
        setError('Please log in to clear your cart');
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

  // Check if product is in cart
  const isProductInCart = (productId) => {
    return cartItem.some(item => (item.product?.id || item.id) === productId);
  };

  // Legacy function for backward compatibility
  const TotalCartPrice = () => {
    return getTotalPrice();
  };

  // Legacy updateQuantity function for backward compatibility
  const updateQuantity = async (productId, action) => {
    console.log('🔄 updateQuantity called:', { productId, action, cartItemLength: cartItem.length });
    
    const item = cartItem.find(item => (item.product?.id || item.id) === productId);
    if (!item) {
      console.error('❌ Item not found in cart:', productId);
      console.log('Available items:', cartItem.map(i => ({ id: i.id, productId: i.product?.id })));
      return;
    }

    const currentQuantity = item.quantity || 1;
    let newQuantity;
    
    if (action === 'add') {
      newQuantity = currentQuantity + 1;
    } else if (action === 'remove') {
      newQuantity = Math.max(1, currentQuantity - 1);
    } else {
      console.error('❌ Invalid action:', action);
      return;
    }

    console.log(`🔄 Updating quantity for product ${productId}: ${currentQuantity} -> ${newQuantity}`);
    
    // If quantity becomes 0, remove the item instead
    if (newQuantity <= 0) {
      console.log('🔄 Quantity is 0, removing item instead');
      await removeFromCart(productId);
    } else {
      await updateCartItemQuantity(productId, newQuantity);
    }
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
    setError,
    isProductInCart,
    TotalCartPrice,
    updateQuantity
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
