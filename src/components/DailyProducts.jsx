import React, { useState, useContext } from 'react';
import { IoMdStar } from 'react-icons/io';
import { FaShoppingCart, FaEye, FaHeart, FaCheck, FaArrowRight } from 'react-icons/fa';
import WishlistButton from './common/WishlistButton';
import { Cartcontext } from '../context/Cartcontext';

const DailyProducts = () => {
    const [hoveredCard, setHoveredCard] = useState(null);
    const { addToCart, addedToCart, loading, isProductInCart } = useContext(Cartcontext);
    
    const products = [
        {
            id: 1, // Try ID 1 first - most likely to exist in backend
            name: "Water pik irrigador dental",
            price: "$165.45",
            rating: 4.5,
            image: "/Img/productitem.png",
            hasDiscount: false,
            category: "Dental Care",
            reviews: 128
        },
        {
            id: 2, // Try ID 2 - also likely to exist
            name: "Waterpik WP-100 Dental Care",
            price: "$82.00",
            originalPrice: "$97.00",
            rating: 4.5,
            image: "/Img/productitem.png",
            hasDiscount: true,
            discount: "15% OFF",
            category: "Dental Care",
            reviews: 256
        },
        {
            id: 3, // Try ID 3
            name: "Siro Lorastad SP",
            price: "$140.89",
            rating: 4.5,
            image: "/Img/productitem.png",
            hasDiscount: false,
            category: "Supplements",
            reviews: 89
        },
        {
            id: 4, // Try ID 4
            name: "Organika Salmon Collagen",
            price: "$74.00",
            originalPrice: "$124.00",
            rating: 4.5,
            image: "/Img/productitem.png",
            hasDiscount: true,
            discount: "40% OFF",
            category: "Beauty & Health",
            reviews: 312
        }
    ];

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        for (let i = 0; i < fullStars; i++) {
            stars.push(<IoMdStar key={i} className="star filled" />);
        }

        if (hasHalfStar) {
            stars.push(<IoMdStar key="half" className="star half" />);
        }

        const emptyStars = 5 - Math.ceil(rating);
        for (let i = 0; i < emptyStars; i++) {
            stars.push(<IoMdStar key={`empty-${i}`} className="star empty" />);
        }

        return stars;
    };

    return (
        <div className="daily-products-section">
            <div className="container">
                <div className="section-header">
                    <div className="header-content">
                        <span className="section-subtitle">FEATURED PRODUCTS</span>
                        <h2 className="section-title">
                            Our <span className="highlight">Best Selling</span> Health Products
                        </h2>
                        <p className="section-description">
                            Handpicked premium products trusted by thousands of customers worldwide
                        </p>
                    </div>
                    <div className="view-all-btn">
                        <button className="btn-view-all">
                            View All Products
                            <FaArrowRight className="btn-icon" />
                        </button>
                    </div>
                </div>

                <div className="products-grid">
                    {products.map((product) => (
                        <div 
                            key={product.id} 
                            className={`product-card ${hoveredCard === product.id ? 'hovered' : ''}`}
                            onMouseEnter={() => setHoveredCard(product.id)}
                            onMouseLeave={() => setHoveredCard(null)}
                        >
                            {/* Product Badges */}
                            <div className="product-badges">
                                {product.hasDiscount && (
                                    <div className="discount-badge">
                                        <span>{product.discount}</span>
                                    </div>
                                )}
                                <div className="category-badge">
                                    <span>{product.category}</span>
                                </div>
                            </div>
                            
                            {/* Wishlist Button */}
                            <div className="wishlist-button">
                                <WishlistButton product={product} />
                            </div>
                            
                            {/* Product Image */}
                            <div className="product-image">
                                <img src={product.image} alt={product.name} />
                                <div className="product-overlay">
                                    <button className="quick-view-btn">
                                        <FaEye />
                                        <span>Quick View</span>
                                    </button>
                                </div>
                            </div>

                            {/* Product Info */}
                            <div className="product-info">
                                <h3 className="product-name">{product.name}</h3>
                                
                                <div className="product-rating">
                                    <div className="stars">
                                        {renderStars(product.rating)}
                                    </div>
                                    <span className="rating-text">({product.rating}) • {product.reviews} reviews</span>
                                </div>

                                <div className="product-pricing">
                                    <span className="current-price">{product.price}</span>
                                    {product.originalPrice && (
                                        <span className="original-price">{product.originalPrice}</span>
                                    )}
                                </div>

                                <button 
                                    className={`add-to-cart-btn ${isProductInCart(product.id) ? 'added' : ''} ${loading ? 'loading' : ''}`}
                                    onClick={() => addToCart(product, 1)}
                                    disabled={loading || isProductInCart(product.id)}
                                >
                                    {isProductInCart(product.id) ? (
                                        <>
                                            <FaCheck />
                                            <span>Added</span>
                                        </>
                                    ) : (
                                        <>
                                            <FaShoppingCart />
                                            <span>{loading ? 'Adding...' : 'Add to Cart'}</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DailyProducts;
