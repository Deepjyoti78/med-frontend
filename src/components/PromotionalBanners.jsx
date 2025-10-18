import React from 'react';
import { FaArrowRight, FaHeart, FaShieldAlt, FaLeaf, FaPills } from 'react-icons/fa';

const PromotionalBanners = () => {
    const banners = [
        {
            id: 1,
            title: "Medication at One Place",
            subtitle: "All your health needs in one convenient location",
            icon: <FaPills />,
            color: "blue",
            hasDiscount: false
        },
        {
            id: 2,
            title: "Naturally Good",
            subtitle: "Pure, natural ingredients for better health",
            icon: <FaLeaf />,
            color: "green",
            hasDiscount: true,
            discount: "20% OFF"
        },
        {
            id: 3,
            title: "Trusted Quality",
            subtitle: "Certified products you can rely on",
            icon: <FaShieldAlt />,
            color: "purple",
            hasDiscount: true,
            discount: "15% OFF"
        },
        {
            id: 4,
            title: "Heart Health",
            subtitle: "Specialized care for your cardiovascular wellness",
            icon: <FaHeart />,
            color: "red",
            hasDiscount: true,
            discount: "25% OFF"
        }
    ];

    return (
        <div className="promotional-banners-section">
            <div className="container">
                <div className="section-header">
                    <div className="header-content">
                        <span className="section-subtitle">SPECIAL OFFERS</span>
                        <h2 className="section-title">
                            Discover Our <span className="highlight">Featured</span> Categories
                        </h2>
                        <p className="section-description">
                            Explore our curated selection of health and wellness products with exclusive offers
                        </p>
                    </div>
                </div>
                
                <div className="banners-grid">
                    {banners.map((banner) => (
                        <div key={banner.id} className={`promotional-banner ${banner.color}`}>
                            {banner.hasDiscount && (
                                <div className="discount-badge">
                                    {banner.discount}
                                </div>
                            )}
                            
                            <div className="banner-icon">
                                {banner.icon}
                            </div>
                            
                            <div className="banner-content">
                                <h3 className="banner-title">{banner.title}</h3>
                                <p className="banner-subtitle">{banner.subtitle}</p>
                                <button className="shop-now-btn">
                                    Shop Now
                                    <FaArrowRight className="btn-icon" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PromotionalBanners;
