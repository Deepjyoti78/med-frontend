import React from 'react';

const PromotionalBanners = () => {
    const banners = [
        {
            id: 1,
            title: "Medication at One Place",
            image: "/Img/bannerimg.png",
            hasDiscount: false
        },
        {
            id: 2,
            title: "Naturally Good",
            image: "/Img/bannerimg.png",
            hasDiscount: true,
            discount: "UP TO 20% OFF"
        },
        {
            id: 3,
            title: "Medlife Products",
            image: "/Img/bannerimg.png",
            hasDiscount: true,
            discount: "UP TO 20% OFF"
        },
        {
            id: 4,
            title: "Medicines Popularly",
            image: "/Img/bannerimg.png",
            hasDiscount: true,
            discount: "UP TO 20% OFF"
        }
    ];

    return (
        <div className="promotional-banners-section">
            <div className="container">
                <div className="banners-grid">
                    {banners.map((banner) => (
                        <div key={banner.id} className="promotional-banner">
                            {banner.hasDiscount && (
                                <div className="discount-badge">
                                    {banner.discount}
                                </div>
                            )}
                            <div className="banner-image">
                                <img src={banner.image} alt={banner.title} />
                            </div>
                            <div className="banner-content">
                                <h3 className="banner-title">{banner.title}</h3>
                                <button className="shop-now-btn">Shop Now</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PromotionalBanners;
