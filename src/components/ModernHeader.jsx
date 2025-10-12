import React from 'react';
import { FaHeart, FaShoppingCart, FaSearch, FaUser, FaLocationDot } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import './ModernHeader.css';

const ModernHeader = () => {
    const menuItems = [
        { label: 'Home', path: '/', icon: '🏠' },
        { label: 'Medicines', path: '/product', icon: '💊' },
        { label: 'Lab Tests', path: '/test-services', icon: '🔬' },
        { label: 'Book Test', path: '/book-test', icon: '📅' }
    ];

    return (
        <header className="modern-header">
            <div className="header-pill-container">
                <div className="header-pill">
                    {/* Logo */}
                    <Link to="/" className="logo-section">
                        <div className="logo-icon">
                            <span className="logo-m">M</span>
                        </div>
                        <div className="logo-text">
                            <span className="logo-title">MediCare</span>
                            <span className="logo-subtitle">Your Health Partner</span>
                        </div>
                    </Link>

                    {/* Search Bar */}
                    <div className="search-section">
                        <div className="search-bar">
                            <div className="location-picker">
                                <FaLocationDot className="location-icon" />
                                <span className="location-text">New Delhi</span>
                            </div>
                            <input 
                                type="text" 
                                placeholder="Search medicines..."
                                className="search-input"
                            />
                            <button className="search-btn">
                                <FaSearch />
                            </button>
                        </div>
                    </div>

                    {/* All 7 Buttons */}
                    <div className="buttons-section">
                        {/* Navigation Buttons */}
                        {menuItems.map((item, index) => (
                            <Link 
                                key={index} 
                                to={item.path} 
                                className={`nav-button ${item.label === 'Home' ? 'active' : ''}`}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                <span className="nav-text">{item.label}</span>
                                {item.label === 'Home' && (
                                    <span className="notification-badge">4</span>
                                )}
                            </Link>
                        ))}

                        {/* Action Buttons */}
                        <Link to="/wishlist" className="nav-button wishlist-button">
                            <FaHeart className="nav-icon" />
                            <span className="nav-text">Wishlist</span>
                            <span className="notification-badge">0</span>
                        </Link>
                        
                        <Link to="/cart" className="nav-button cart-button">
                            <FaShoppingCart className="nav-icon" />
                            <span className="nav-text">Cart</span>
                            <span className="notification-badge">0</span>
                        </Link>
                        
                        <Link to="/profile" className="nav-button profile-button">
                            <FaUser className="nav-icon" />
                            <span className="nav-text">User</span>
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default ModernHeader;
