import React, { useState, useCallback, useEffect } from 'react';
import { FaHeart } from "react-icons/fa";
import { useWishlist } from '../../context/Wishlistcontext';
import { useApiData } from '../../context/Datacontext';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import './WishlistButton.css';

const WishlistButton = ({ product, size = 18 }) => {
    const { wishListItem, toggleWishlist } = useWishlist();
    const { isLoggedIn } = useApiData();
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    
    // Check if product is in wishlist
    const isInWishlist = wishListItem?.some(item => 
        (item.product?.id === product.id) || (item.id === product.id)
    );

    const handleClick = useCallback(async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        // Prevent double clicks while loading
        if (isLoading) return;

        // Check authentication using proper context
        
        // For now, let's disable the redirect to see if that's causing the issue
        // if (!isLoggedIn) {
        //     console.log('WishlistButton: User not logged in, redirecting to login');
        //     navigate('/LoginPage');
        //     return;
        // }
        
        setIsLoading(true);
        setIsAnimating(true);
        
        try {
            const success = await toggleWishlist(product);
            
            if (success) {
                // Keep animation for a short while after success
                setTimeout(() => {
                    setIsAnimating(false);
                }, 300);
            } else {
                setIsAnimating(false);
            }
        } catch (error) {
            console.error('WishlistButton: Error toggling wishlist:', error);
            setIsAnimating(false);
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, navigate, product, toggleWishlist]);

    return (
        <button
            onClick={handleClick}
            className={`wishlist-button ${isInWishlist ? 'active' : ''} ${isAnimating ? 'animating' : ''}`}
            disabled={isLoading}
            aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            type="button"
        >
            <FaHeart
                style={{
                    fontSize: `${size}px`,
                    color: isInWishlist ? '#dc3545' : '#6c757d',
                    transition: 'all 0.3s ease',
                    transform: isAnimating ? 'scale(1.2)' : 'scale(1)',
                }}
            />
        </button>
    );
};

WishlistButton.propTypes = {
    product: PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    }).isRequired,
    size: PropTypes.number,
};

export default WishlistButton;