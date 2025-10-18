import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getWishlist, addToWishlist, deleteWishlistProduct } from "./ApiService";
import { useUser } from "./UserContext";

export const Wishlistcontext = createContext(null);

export const WishlistProvider = ({ children }) => {
    const [wishListItem, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { handleInvalidToken } = useUser();

    const fetchWishlist = useCallback(async () => {
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        
        if (!isLoggedIn) {
            setWishlist([]);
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
            console.error("❌ Failed to fetch wishlist from API:", err);
            
            // Handle 401 errors gracefully
            if (err.response?.status === 401) {
                console.log('🔒 Authentication error in wishlist, user needs to login again');
                handleInvalidToken();
                setWishlist([]);
                setError('Please log in to view your wishlist');
                return;
            }
            
            // For other errors, set error state
            setError('Failed to load wishlist. Please check your connection and try again.');
            setWishlist([]);
        } finally {
            setLoading(false);
        }
    }, [handleInvalidToken]);

    useEffect(() => {
        fetchWishlist();
    }, [fetchWishlist]);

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
                setWishlist(prev => prev.filter(item => item.id !== existingItem.id));
                
                // Call API to remove from backend
                try {
                    await deleteWishlistProduct(existingItem.id);
                    console.log('✅ Successfully removed from backend wishlist');
                } catch (apiError) {
                    console.error('❌ API removal failed:', apiError);
                    if (apiError.response?.status === 401) {
                        console.log('🔑 Token expired during wishlist operation');
                        handleInvalidToken();
                    }
                    // Revert local state on API failure
                    setWishlist(prev => [...prev, existingItem]);
                    return false;
                }
            } else {
                // Add to wishlist
                console.log('WishlistContext: Adding item to wishlist:', product);
                
                // Create temporary item for local state
                const tempItem = {
                    id: `temp_${Date.now()}`,
                    product: product,
                    created_at: new Date().toISOString()
                };
                
                // Update local state immediately for better UX
                setWishlist(prev => [...prev, tempItem]);
                
                // Call API to add to backend
                try {
                    const res = await addToWishlist({ product_id: product.id });
                    console.log('✅ Successfully added to backend wishlist:', res);
                    
                    // Update local state with real ID from backend
                    setWishlist(prev => prev.map(item => 
                        item.id === tempItem.id 
                            ? { ...item, id: res.data.id || res.data.product_id }
                            : item
                    ));
                } catch (apiError) {
                    console.error('❌ API add failed:', apiError);
                    if (apiError.response?.status === 401) {
                        console.log('🔑 Token expired during wishlist operation');
                        handleInvalidToken();
                    }
                    // Revert local state on API failure
                    setWishlist(prev => prev.filter(item => item.id !== tempItem.id));
                    return false;
                }
            }
            return true;
        } catch (err) {
            console.error("❌ Wishlist operation failed:", err);
            return false;
        }
    }, [wishListItem, handleInvalidToken]);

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
