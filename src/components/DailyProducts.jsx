import React from 'react';
import { IoMdStar } from 'react-icons/io';
import WishlistButton from './common/WishlistButton';

const DailyProducts = () => {
    const products = [
        {
            id: 1,
            name: "Water pik irrigador dental",
            price: "$165.45",
            rating: 4.5,
            image: "/Img/productitem.png",
            hasDiscount: false
        },
        {
            id: 2,
            name: "Waterpik WP-100 Dental Care",
            price: "$82.00",
            originalPrice: "$97.00",
            rating: 4.5,
            image: "/Img/productitem.png",
            hasDiscount: true,
            discount: "15% OFF"
        },
        {
            id: 3,
            name: "Siro Lorastad SP",
            price: "$140.89",
            rating: 4.5,
            image: "/Img/productitem.png",
            hasDiscount: false
        },
        {
            id: 4,
            name: "Organika Salmon Collagen",
            price: "$74.00",
            originalPrice: "$124.00",
            rating: 4.5,
            image: "/Img/productitem.png",
            hasDiscount: true,
            discount: "40% OFF"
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
                    <span className="section-subtitle">Our Daily Products</span>
                    <h2 className="section-title">+10,000 Pharmacy products daily!</h2>
                </div>

                <div className="products-grid">
                    {products.map((product) => (
                        <div key={product.id} className="product-card">
                            {product.hasDiscount && (
                                <div className="discount-badge">
                                    {product.discount}
                                </div>
                            )}
                            
                            <div className="wishlist-button">
                                <WishlistButton product={product} />
                            </div>
                            
                            <div className="product-image">
                                <img src={product.image} alt={product.name} />
                            </div>

                            <div className="product-info">
                                <h3 className="product-name">{product.name}</h3>
                                
                                <div className="product-rating">
                                    <div className="stars">
                                        {renderStars(product.rating)}
                                    </div>
                                    <span className="rating-text">({product.rating})</span>
                                </div>

                                <div className="product-pricing">
                                    <span className="current-price">{product.price}</span>
                                    {product.originalPrice && (
                                        <span className="original-price">{product.originalPrice}</span>
                                    )}
                                </div>

                                <button className="add-to-cart-btn">ADD TO CART</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DailyProducts;
