import React, { useState, useContext, useEffect } from 'react';
import { FaHeart, FaShoppingCart, FaSearch, FaUser, FaMapMarkerAlt, FaSignOutAlt, FaSignInAlt } from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Cartcontext } from '../context/Cartcontext';
import { Wishlistcontext } from '../context/Wishlistcontext';
import { useUser } from '../context/UserContext';
import HealthcareLoginModal from './HealthcareLoginModal';
import { useDebounce } from '../hooks/useDebounce';
import './ModernHeader.css';

const ModernHeader = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { cartItem } = useContext(Cartcontext);
    const { wishListItem } = useContext(Wishlistcontext);
    const { userData, logout, login, isInitialized, isLoggedIn } = useUser();
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [isNavigating, setIsNavigating] = useState(false);
    
    // Search functionality
    const [searchTerm, setSearchTerm] = useState("");
    const debouncedSearchTerm = useDebounce(searchTerm, 500);

    const isUserLoggedIn = isInitialized && isLoggedIn;

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleOpenLoginModal = () => {
        setShowLoginModal(true);
    };

    const handleCloseLoginModal = () => {
        setShowLoginModal(false);
    };

    // Protected navigation function to prevent rapid navigation
    const safeNavigate = (path) => {
        if (isNavigating) {
            console.log('🚫 Navigation blocked - already navigating');
            return;
        }
        
        console.log('🚀 Navigating to:', path);
        setIsNavigating(true);
        
        try {
            navigate(path);
        } catch (error) {
            console.error('❌ Navigation error:', error);
        }
        
        // Reset navigation state after a delay
        setTimeout(() => {
            setIsNavigating(false);
        }, 1000);
    };

    // Handle search
    const handleSearch = (e) => {
        e.preventDefault();
        if (debouncedSearchTerm.trim()) {
            navigate(`/product?search=${encodeURIComponent(debouncedSearchTerm.trim())}`);
        }
    };
    
    const menuItems = [
        { label: 'Home', path: '/', icon: '🏠' },
        { label: 'Medicines', path: '/product', icon: '💊' },
        { label: 'Lab Tests', path: '/test-services', icon: '🔬' },
        { label: 'Book Test', path: '/book-test', icon: '📅' }
    ];
    
    const actionItems = [
        { label: 'Wishlist', path: '/wishlist', icon: '❤️' },
        { label: 'Cart', path: '/cart', icon: '🛒' }
    ];

    const userMenuItems = [
        { label: 'My Orders', path: '/orders', icon: '📦' },
        { label: 'Addresses', path: '/addresses', icon: '📍' },
        { label: 'Profile', path: '/profile', icon: '👤' }
    ];

    const isActive = (path) => {
        if (path === '/' && location.pathname === '/') return true;
        if (path !== '/' && location.pathname.startsWith(path)) return true;
        return false;
    };

    return (
        <header className="modern-header">
            <div className="header-container">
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

                    {/* Search Box */}
                    <div className="search-section">
                        <form onSubmit={handleSearch} className="search-input-wrapper">
                            <FaSearch className="search-icon" />
                            <input 
                                type="text" 
                                placeholder="Search medicines..."
                                className="search-input"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </form>
                    </div>

                    {/* Navigation Buttons */}
                    <nav className="nav-section">
                        {/* Main Navigation */}
                        {menuItems.map((item, index) => (
                            <Link 
                                key={index} 
                                to={item.path} 
                                className={`nav-button ${isActive(item.path) ? 'active' : ''}`}
                            >
                                <span className="nav-text">{item.label}</span>
                            </Link>
                        ))}
                        
                        {/* Action Items */}
                        {actionItems.map((item, index) => (
                            <Link 
                                key={index} 
                                to={item.path} 
                                className={`nav-button ${isActive(item.path) ? 'active' : ''}`}
                            >
                                <span className="nav-text">{item.label}</span>
                                {item.label === 'Wishlist' && wishListItem && (
                                    <span className="notification-badge">{wishListItem.length}</span>
                                )}
                                {item.label === 'Cart' && (
                                    <span className={`notification-badge ${cartItem.length > 0 ? 'has-items' : ''}`}>
                                        {cartItem.length}
                                    </span>
                                )}
                            </Link>
                        ))}
                        
                        {/* User Authentication */}
                        {isUserLoggedIn ? (
                            <button 
                                onClick={() => {
                                    console.log('🟢 Logged-in user button clicked - navigating to profile');
                                    console.log('🟢 Current location:', location.pathname);
                                    console.log('🟢 User state:', { isLoggedIn, userData: !!userData, isInitialized });
                                    
                                    // Try safeNavigate first, fallback to direct navigate
                                    try {
                                        safeNavigate('/profile');
                                    } catch (error) {
                                        console.error('❌ SafeNavigate failed, using direct navigate:', error);
                                        navigate('/profile');
                                    }
                                }}
                                className="nav-button user-profile-link"
                                style={{
                                    background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
                                    border: '2px solid #7c3aed',
                                    cursor: 'pointer',
                                    borderRadius: '12px',
                                    padding: '8px 12px',
                                    minWidth: '120px',
                                    justifyContent: 'center',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    color: '#7c3aed',
                                    fontWeight: 'bold',
                                    textDecoration: 'none',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                <FaUser className="nav-icon" />
                                <span className="nav-text">
                                    {userData?.name || 
                                     (localStorage.getItem('userData') ? JSON.parse(localStorage.getItem('userData')).name : 'User') || 
                                     'User'}
                                </span>
                            </button>
                        ) : (
                            <button 
                                onClick={() => handleOpenLoginModal()}
                                className="nav-button signin-button"
                                style={{
                                    background: "linear-gradient(135deg, #0552AA 0%, #044089 100%)",
                                    border: 'none',
                                    color: 'white',
                                    fontWeight: '600',
                                    padding: '8px 16px',
                                    borderRadius: '8px',
                                    fontSize: '0.9rem',
                                    minWidth: '120px'
                                }}
                            >
                                <FaUser className="nav-icon me-2" />
                                <span className="nav-text">Sign In / Login</span>
                            </button>
                        )}
                    </nav>
                </div>
            </div>
            
            {/* Healthcare Login Modal */}
            <HealthcareLoginModal 
                show={showLoginModal} 
                onHide={handleCloseLoginModal}
            />
        </header>
    );
};

export default ModernHeader;