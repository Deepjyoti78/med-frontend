import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getWishlist, addToWishlist, deleteWishlistProduct } from "./ApiService";

export const Wishlistcontext = createContext(null);

export const WishlistProvider = ({ children }) => {
    const [wishListItem, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Load initial wishlist data
    const fetchWishlist = useCallback(async () => {
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        console.log('WishlistContext: fetchWishlist called, isLoggedIn:', isLoggedIn);
        
        if (!isLoggedIn) {
            console.log('WishlistContext: User not logged in, setting empty wishlist');
            setWishlist([]);
            setLoading(false);
            return;
        }

        // Don't override local state if we already have items
        const currentWishlist = wishListItem || [];
        if (currentWishlist.length > 0) {
            console.log('WishlistContext: Already have local wishlist items, skipping API fetch');
            setLoading(false);
            return;
        }

        try {
            console.log('WishlistContext: Fetching wishlist from API');
            const res = await getWishlist();
            console.log('WishlistContext: API response:', res.data);
            
            const items = Array.isArray(res.data) ? res.data : res.data.results || [];
            const formatted = items
                .filter(item => item && (item.id || item.product_id))
                .map(item => ({
                    id: item.id || item.product_id,
                    product: item.product || item
                }));
            
            console.log('WishlistContext: Formatted items from API:', formatted);
            
            // Only set wishlist if we got items from API, otherwise keep local state
            if (formatted.length > 0) {
                setWishlist(formatted);
            }
        } catch (err) {
            console.error("Failed to fetch wishlist from API:", err);
            // Don't clear local state if API fails
            console.log('WishlistContext: API failed, keeping local state');
        } finally {
            setLoading(false);
        }
    }, [wishListItem]);

    useEffect(() => {
        fetchWishlist();
    }, [fetchWishlist]);

    const toggleWishlist = useCallback(async (product) => {
        console.log('WishlistContext: toggleWishlist called with:', product);
        
        if (!product?.id) {
            console.error('Invalid product:', product);
            return false;
        }

        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        console.log('WishlistContext: User logged in:', isLoggedIn);
        
        if (!isLoggedIn) {
            console.log('WishlistContext: User not logged in, storing pending wishlist item');
            localStorage.setItem('pendingWishlistAdd', JSON.stringify(product));
            return false;
        }

        try {
            const existingItem = wishListItem.find(item => 
                (item.product?.id === product.id) || (item.id === product.id)
            );

            if (existingItem) {
                // Remove from wishlist
                console.log('WishlistContext: Removing item from wishlist:', existingItem);
                setWishlist(prev => prev.filter(item => 
                    item.id !== existingItem.id
                ));
                
                // Try to call API, but don't fail if it doesn't work
                try {
                    await deleteWishlistProduct(existingItem.id);
                    console.log('WishlistContext: Successfully removed from API');
                } catch (apiError) {
                    console.log('WishlistContext: API removal failed, but local state updated:', apiError);
                }
            } else {
                // Add to wishlist
                console.log('WishlistContext: Adding item to wishlist:', product);
                const tempId = Date.now();
                setWishlist(prev => [...prev, { id: tempId, product }]);
                
                // Try to call API, but don't fail if it doesn't work
                try {
                    const res = await addToWishlist({ product_id: product.id });
                    const newId = res.data?.id || res.data?.wishlist_id || tempId;
                    
                    setWishlist(prev => prev.map(item => 
                        item.id === tempId ? { ...item, id: newId } : item
                    ));
                    console.log('WishlistContext: Successfully added to API with ID:', newId);
                } catch (apiError) {
                    console.log('WishlistContext: API add failed, but local state updated:', apiError);
                }
            }
            return true;
        } catch (err) {
            console.error("Wishlist operation failed:", err);
            return false;
        }
    }, [wishListItem, fetchWishlist]);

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