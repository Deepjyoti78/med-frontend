import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getWishlist, addToWishlist, deleteWishlistProduct } from "./ApiService";
import { useUser } from "./UserContext";

export const Wishlistcontext = createContext(null);

export const WishlistProvider = ({ children }) => {
    const [wishListItem, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { validateToken, handleInvalidToken } = useUser();

    // Load initial wishlist data
    const fetchWishlist = useCallback(async () => {
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        const token = localStorage.getItem('Access');
        
        if (!isLoggedIn) {
            setWishlist([]);
            setLoading(false);
            return;
        }

        // Try to fetch wishlist directly from backend - let API handle authentication
        console.log('🔄 Fetching wishlist from backend...');

        try {
            const res = await getWishlist();
            
            const items = Array.isArray(res.data) ? res.data : res.data.results || [];
            const formatted = items
                .filter(item => item && (item.id || item.product_id))
                .map(item => ({
                    id: item.id || item.product_id,
                    product: item.product || item
                }));
            
            console.log('WishlistContext: Formatted items from API:', formatted);
            setWishlist(formatted);
            setError(null);
        } catch (err) {
            console.error("Failed to fetch wishlist from API:", err);
            
            // Handle 401 errors gracefully
            if (err.response?.status === 401) {
                console.log('🔒 Authentication error in wishlist, user needs to login again');
                handleInvalidToken();
                setWishlist([]);
                setError('Please log in to view your wishlist');
                return;
            }
            
            // For other errors, set error state but don't clear wishlist
            setError('Failed to load wishlist');
            console.log('WishlistContext: API failed, keeping local state');
        } finally {
            setLoading(false);
        }
    }, [validateToken]);

    useEffect(() => {
        console.log('⭐ WishlistContext: Initializing...');
        fetchWishlist();
    }, []);

    const toggleWishlist = useCallback(async (product) => {
        console.log('WishlistContext: toggleWishlist called with:', product);
        
        if (!product?.id) {
            console.error('Invalid product:', product);
            return false;
        }

        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        
        if (!isLoggedIn) {
            console.log('WishlistContext: User not logged in, storing pending wishlist item');
            localStorage.setItem('pendingWishlistAdd', JSON.stringify(product));
            return false;
        }

        // Validate token before making API calls
        console.log('🔑 Validating token before wishlist operation...');
        const isTokenValid = await validateToken();
        
        if (!isTokenValid) {
            console.log('❌ Token validation failed for wishlist operation, using localStorage only');
            
            // Still allow local operations but don't sync with backend
            const existingItem = wishListItem.find(item => 
                (item.product?.id === product.id) || (item.id === product.id)
            );

            if (existingItem) {
                // Remove from local wishlist
                console.log('WishlistContext: Removing item from local wishlist:', existingItem);
                setWishlist(prev => {
                    const updated = prev.filter(item => item.id !== existingItem.id);
                    
                    // Save to localStorage
                    try {
                        localStorage.setItem('localWishlist', JSON.stringify(updated));
                        console.log('💾 Wishlist saved to localStorage');
                    } catch (error) {
                        console.error('Error saving wishlist to localStorage:', error);
                    }
                    
                    return updated;
                });
            } else {
                // Add to local wishlist
                console.log('WishlistContext: Adding item to local wishlist:', product);
                const tempId = Date.now();
                setWishlist(prev => {
                    const updated = [...prev, { id: tempId, product }];
                    
                    // Save to localStorage
                    try {
                        localStorage.setItem('localWishlist', JSON.stringify(updated));
                        console.log('💾 Wishlist saved to localStorage');
                    } catch (error) {
                        console.error('Error saving wishlist to localStorage:', error);
                    }
                    
                    return updated;
                });
            }
            
            return true;
        }

        try {
            console.log('✅ Token validation passed, proceeding with wishlist operation');
            const existingItem = wishListItem.find(item => 
                (item.product?.id === product.id) || (item.id === product.id)
            );

            if (existingItem) {
                // Remove from wishlist
                console.log('WishlistContext: Removing item from wishlist:', existingItem);
                setWishlist(prev => {
                    const updated = prev.filter(item => item.id !== existingItem.id);
                    
                    // Save to localStorage
                    try {
                        localStorage.setItem('localWishlist', JSON.stringify(updated));
                        console.log('💾 Wishlist saved to localStorage');
                    } catch (error) {
                        console.error('Error saving wishlist to localStorage:', error);
                    }
                    
                    return updated;
                });
                
                // Try API call with valid token
                try {
                    await deleteWishlistProduct(existingItem.id);
                    console.log('WishlistContext: Successfully removed from API');
                } catch (apiError) {
                    console.log('WishlistContext: API removal failed, but local state updated:', apiError);
                    
                    // If API fails with 401, it means token expired during operation
                    if (apiError.response?.status === 401) {
                        console.log('🔑 Token expired during wishlist operation');
                        handleInvalidToken();
                    }
                }
            } else {
                // Add to wishlist
                console.log('WishlistContext: Adding item to wishlist:', product);
                const tempId = Date.now();
                setWishlist(prev => {
                    const updated = [...prev, { id: tempId, product }];
                    
                    // Save to localStorage
                    try {
                        localStorage.setItem('localWishlist', JSON.stringify(updated));
                        console.log('💾 Wishlist saved to localStorage');
                    } catch (error) {
                        console.error('Error saving wishlist to localStorage:', error);
                    }
                    
                    return updated;
                });
                
                // Try API call with valid token
                try {
                    const res = await addToWishlist({ product_id: product.id });
                    const newId = res.data?.id || res.data?.wishlist_id || tempId;
                    
                    setWishlist(prev => prev.map(item => 
                        item.id === tempId ? { ...item, id: newId } : item
                    ));
                    console.log('WishlistContext: Successfully added to API with ID:', newId);
                } catch (apiError) {
                    console.log('WishlistContext: API add failed, but local state updated:', apiError);
                    
                    // If API fails with 401, it means token expired during operation
                    if (apiError.response?.status === 401) {
                        console.log('🔑 Token expired during wishlist operation');
                        handleInvalidToken();
                    }
                }
            }
            return true;
        } catch (err) {
            console.error("Wishlist operation failed:", err);
            return false;
        }
    }, [wishListItem, validateToken, handleInvalidToken]);

    // Check for pending wishlist additions after login
    useEffect(() => {
        const token = localStorage.getItem("Access");
        const pendingAdd = localStorage.getItem('pendingWishlistAdd');
        
        if (token && pendingAdd) {
            try {
                const product = JSON.parse(pendingAdd);
                toggleWishlist(product);
            } catch (err) {
                console.error("Failed to process pending wishlist item:", err);
            } finally {
                localStorage.removeItem('pendingWishlistAdd');
            }
        }
    }, [toggleWishlist]);

    const value = {
        wishListItem,
        toggleWishlist,
        loading,
        error,
        fetchWishlist
    };

    return (
        <Wishlistcontext.Provider value={value}>
            {children}
        </Wishlistcontext.Provider>
    );
};

export const useWishlist = () => {
    const context = useContext(Wishlistcontext);
    if (!context) {
        throw new Error("useWishlist must be used within a WishlistProvider");
    }
    return context;
};