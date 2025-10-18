import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getWishlist, addToWishlist, deleteWishlistProduct } from "./ApiService";
import { useUser } from "./UserContext";

export const Wishlistcontext = createContext(null);

export const WishlistProvider = ({ children }) => {
    const [wishListItem, setWishlist] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    // Removed handleInvalidToken to prevent aggressive logouts

    const fetchWishlist = useCallback(async () => {
        const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
        const isLoggedIn = !!token;
        
        if (!isLoggedIn) {
            console.log('⚠️ User not logged in, checking localStorage for wishlist...');
            // Try to load from localStorage even if not logged in
            try {
                const localWishlist = localStorage.getItem('localWishlist');
                if (localWishlist) {
                    const parsed = JSON.parse(localWishlist);
                    setWishlist(parsed);
                    console.log('✅ Wishlist loaded from localStorage:', parsed.length, 'items');
                } else {
                    setWishlist([]);
                }
            } catch (error) {
                console.error('❌ Error loading wishlist from localStorage:', error);
                setWishlist([]);
            }
            setLoading(false);
            return;
        }

        try {
            console.log('🔄 Fetching wishlist from backend...');
            const res = await getWishlist();
            
            const items = Array.isArray(res.data) ? res.data : res.data.results || [];
            const formatted = items
                .filter(item => item && (item.id || item.product_id))
                .map(item => ({
                    id: item.id || item.product_id,
                    product: item.product || item,
                    created_at: item.created_at || new Date().toISOString()
                }));

            console.log('✅ Wishlist loaded from backend:', formatted.length, 'items');
            setWishlist(formatted);
            setError(null);
        } catch (err) {
            console.log('⚠️ Backend wishlist fetch failed, checking localStorage...');
            
            // Handle 401 errors gracefully
            if (err.response?.status === 401) {
                console.log('🔒 Authentication error in wishlist, checking localStorage...');
            }
            
            // Fallback to localStorage
            try {
                const localWishlist = localStorage.getItem('localWishlist');
                if (localWishlist) {
                    const parsed = JSON.parse(localWishlist);
                    setWishlist(parsed);
                    console.log('✅ Wishlist loaded from localStorage fallback:', parsed.length, 'items');
                    setError(null);
                } else {
                    setWishlist([]);
                    console.log('📝 No local wishlist found');
                    setError('Backend unavailable, no local data');
                }
            } catch (localError) {
                console.error('❌ Error loading wishlist from localStorage:', localError);
                setWishlist([]);
                setError('Failed to load wishlist data');
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const loadWishlistWithTimeout = async () => {
            try {
                console.log('🔄 WishlistContext: Loading wishlist...');
                await fetchWishlist();
                console.log('✅ WishlistContext: Wishlist loaded successfully');
            } catch (error) {
                console.error('❌ WishlistContext: Error loading wishlist:', error);
                // Don't leave in loading state if backend fails
                setLoading(false);
            }
        };
        
        loadWishlistWithTimeout();
    }, []); // Remove dependency to prevent infinite re-renders

    const toggleWishlist = useCallback(async (product) => {
        if (!product?.id) {
            console.error('Invalid product:', product);
            return false;
        }

        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        
        if (!isLoggedIn) {
            console.log('WishlistContext: User not logged in, cannot modify wishlist');
            return false;
        }

        try {
            console.log('🔄 Performing wishlist operation via backend API...');
            const existingItem = wishListItem.find(item => 
                (item.product?.id === product.id) || (item.id === product.id)
            );

            if (existingItem) {
                // Remove from wishlist
                console.log('WishlistContext: Removing item from wishlist:', existingItem);
                
                // Update local state immediately for better UX
                const updatedWishlist = wishListItem.filter(item => item.id !== existingItem.id);
                setWishlist(updatedWishlist);
                
                // Save to localStorage immediately
                try {
                    localStorage.setItem('localWishlist', JSON.stringify(updatedWishlist));
                    console.log('💾 Wishlist saved to localStorage');
                } catch (storageError) {
                    console.error('❌ Error saving wishlist to localStorage:', storageError);
                }
                
                // Try to call API to remove from backend (non-blocking)
                try {
                    await deleteWishlistProduct(existingItem.id);
                    console.log('✅ Successfully removed from backend wishlist');
                } catch (apiError) {
                    console.log('📡 Backend removal failed, but item removed from local wishlist');
                    // Don't revert - keep the local change since backend is unavailable
                    // The item is already removed from localStorage, so it's persistent
                }
            } else {
                // Add to wishlist
                console.log('WishlistContext: Adding item to wishlist:', product);
                
                // Create item for local state
                const newItem = {
                    id: `local_${Date.now()}`,
                    product: product,
                    created_at: new Date().toISOString()
                };
                
                // Update local state immediately for better UX
                const updatedWishlist = [...wishListItem, newItem];
                setWishlist(updatedWishlist);
                
                // Save to localStorage immediately
                try {
                    localStorage.setItem('localWishlist', JSON.stringify(updatedWishlist));
                    console.log('💾 Wishlist saved to localStorage');
                } catch (storageError) {
                    console.error('❌ Error saving wishlist to localStorage:', storageError);
                }
                
                // Try to call API to add to backend (non-blocking)
                try {
                    const res = await addToWishlist({ product_id: product.id });
                    console.log('✅ Successfully added to backend wishlist:', res);
                    
                    // Update local state with real ID from backend if available
                    if (res && res.data && (res.data.id || res.data.product_id)) {
                        setWishlist(prev => prev.map(item => 
                            item.id === newItem.id 
                                ? { ...item, id: res.data.id || res.data.product_id }
                                : item
                        ));
                    }
                } catch (apiError) {
                    console.log('📡 Backend addition failed, but item added to local wishlist');
                    // Don't revert - keep the local change since backend is unavailable
                    // The item is already saved to localStorage, so it's persistent
                }
            }
            return true;
        } catch (err) {
            console.error("❌ Wishlist operation failed:", err);
            return false;
        }
    }, [wishListItem]);

    const isInWishlist = useCallback((productId) => {
        return wishListItem.some(item => 
            (item.product?.id === productId) || (item.id === productId)
        );
    }, [wishListItem]);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    const contextValue = {
        wishListItem,
        loading,
        error,
        toggleWishlist,
        isInWishlist,
        fetchWishlist,
        clearError
    };

    return (
        <Wishlistcontext.Provider value={contextValue}>
            {children}
        </Wishlistcontext.Provider>
    );
};

export const useWishlist = () => {
    const context = useContext(Wishlistcontext);
    if (!context) {
        throw new Error('useWishlist must be used within a WishlistProvider');
    }
    return context;
};
