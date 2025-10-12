import React from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const PopularCategories = () => {
    const navigate = useNavigate();
    const categories = [
        {
            id: 1,
            name: "Vitamin & Nutrition",
            description: "Essential vitamins and supplements",
            background: "light-peach",
            image: "/Img/Cat1.png",
            icon: "💊"
        },
        {
            id: 2,
            name: "Healthcare Device",
            description: "Medical devices and equipment",
            background: "light-pink",
            image: "/Img/Cat2.png",
            icon: "🩺"
        },
        {
            id: 3,
            name: "Ayurveda Products",
            description: "Natural and herbal remedies",
            background: "light-mint",
            image: "/Img/Cat3.png",
            icon: "🌿"
        },
        {
            id: 4,
            name: "Personal Care",
            description: "Hygiene and wellness products",
            background: "light-orange",
            image: "/Img/Cat4.png",
            icon: "🧴"
        },
        {
            id: 5,
            name: "Health Conditions",
            description: "Specialized health solutions",
            background: "light-purple",
            image: "/Img/Cat5.png",
            icon: "🏥"
        },
        {
            id: 6,
            name: "Lab Tests",
            description: "Diagnostic and health tests",
            background: "light-blue",
            image: "/Img/healthImg.png",
            icon: "🔬"
        }
    ];

    return (
        <div className="popular-categories-section">
            <div className="section-header">
                <span className="section-subtitle">Our Categories</span>
                <h2 className="section-title">Popular Categories</h2>
            </div>

            <div className="categories-grid">
                {categories.map((category) => (
                    <div 
                        key={category.id} 
                        className={`category-card ${category.background}`}
                        onClick={() => navigate('/product')}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                navigate('/product');
                            }
                        }}
                        aria-label={`Go to ${category.name} products`}
                    >
                        <div className="category-header">
                            <span className="category-icon">{category.icon}</span>
                            <h3 className="category-name">{category.name}</h3>
                        </div>
                        <div className="category-image">
                            <img src={category.image} alt={category.name} />
                        </div>
                        <p className="category-description">{category.description}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PopularCategories;
