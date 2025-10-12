import React, { useState, useContext, useEffect, useRef } from 'react';
import { Container, Row, Col, Form, Button, Offcanvas, NavDropdown, Dropdown } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaSearch, FaLocationArrow, FaHeart, FaShoppingCart, FaUser, FaBars, FaHome, FaPills, FaFlask, FaCalendarCheck } from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';
import { Cartcontext } from '../context/Cartcontext';
import { Wishlistcontext } from '../context/Wishlistcontext';
import { useUser } from '../context/UserContext';
import LoginModal from './Login/LoginModal';
import './Header.css';

const Header = () => {
    const { cartItem } = useContext(Cartcontext);
    const { wishListItem } = useContext(Wishlistcontext);
    const { userData, logout } = useUser();
    const navigate = useNavigate();
    const location = useLocation();
    const [show, setShow] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [userLocation, setUserLocation] = useState('New Delhi');
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState([]);

    // Navigation items
    const navigationItems = [
        { path: '/', label: 'Home', icon: FaHome },
        { path: '/product', label: 'Medicines', icon: FaPills },
        { path: '/test-services', label: 'Lab Tests', icon: FaFlask },
        { path: '/book-test', label: 'Book Test', icon: FaCalendarCheck }
    ];

    // Mock search results
    const mockProducts = [
        { id: 1, name: 'Paracetamol 500mg', type: 'medicine' },
        { id: 2, name: 'Vitamin D3', type: 'medicine' },
        { id: 3, name: 'Blood Test', type: 'lab' },
        { id: 4, name: 'Diabetes Test', type: 'lab' }
    ];

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const getLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position) => {
                setUserLocation('Current Location');
            });
        }
    };

    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        
        if (query.length > 2) {
            const filtered = mockProducts.filter(item =>
                item.name.toLowerCase().includes(query.toLowerCase())
            );
            setResults(filtered);
        } else {
            setResults([]);
        }
    };

    const isActiveRoute = (path) => {
        return location.pathname === path;
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // Debug logging
    useEffect(() => {
        console.log('Header: Current location:', location.pathname);
        console.log('Header: User data:', userData);
        console.log('Header: User name:', userData?.name);
        console.log('Header: Is logged in:', userData ? 'Yes' : 'No');
        console.log('Header: localStorage Access:', localStorage.getItem('Access'));
        console.log('Header: localStorage userData:', localStorage.getItem('userData'));
    }, [location.pathname, userData]);

    return (
        <header style={{
            borderBottom: '2px solid #e2e8f0',
            borderRadius: '0 0 16px 16px',
            margin: '0.5rem 0.25rem 0 0.25rem',
            backdropFilter: 'blur(10px)',
            background: 'rgba(255, 255, 255, 0.95)',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
            overflow: 'visible',
            whiteSpace: 'nowrap'
        }}>
            <Container style={{ maxWidth: '100%', paddingLeft: '0.5rem', paddingRight: '0.5rem' }}>
                <div style={{ padding: '0.5rem 0' }}>
                    <Row className="align-items-center" style={{ flexWrap: 'nowrap', overflow: 'visible' }}>
                        {/* Left Side - Logo + Search */}
                    <Col md={7} className="d-flex align-items-center">
                            {/* Logo */}
                            <Link to="/" className="text-decoration-none me-1" style={{ marginLeft: '0px' }}>
                                <div className="d-flex align-items-center">
                                    <div className="logo-icon me-1" style={{
                                        width: '40px',
                                        height: '40px',
                                        background: 'linear-gradient(135deg, #0552AA 0%, #044089 100%)',
                                        borderRadius: '8px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontSize: '18px',
                                        fontWeight: 'bold'
                                    }}>
                                        M
                                    </div>
                                    <div className="logo-text">
                                        <div style={{ fontSize: '17px', fontWeight: '600', color: '#0552AA', lineHeight: '1.2' }}>
                                            MediCare
                                        </div>
                                        <div style={{ fontSize: '10px', color: '#64748b', lineHeight: '1' }}>
                                            Your Health Partner
                                        </div>
                                    </div>
                            </div>
                        </Link>

                            {/* Search Bar */}
                            <div className="SearchBar input-group px-2 py-1 rounded-pill" style={{ 
                                maxWidth: '220px', 
                                width: '220px',
                                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                                border: '2px solid #e2e8f0',
                                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
                                transition: 'all 0.3s ease'
                            }}>
                                <div className="d-flex align-items-center me-1 px-1 py-1 rounded" style={{
                                    background: 'white',
                                    border: '1px solid #e2e8f0',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease',
                                    whiteSpace: 'nowrap'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = '#0552AA';
                                    e.currentTarget.style.background = '#f8fafc';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = '#e2e8f0';
                                    e.currentTarget.style.background = 'white';
                                }}
                                onClick={getLocation}>
                                    <FaLocationArrow
                                        className="me-1"
                                        style={{ color: "#0552AA", fontSize: '10px' }}
                                    />
                                    <span style={{ fontSize: '11px', fontWeight: '600', color: '#1e293b' }}>{userLocation}</span>
                            </div>

                                <div className="position-relative flex-grow-1">
                                    <Form.Control
                                        type="search"
                                        placeholder="Search medicines..."
                                        className="border-0 bg-transparent"
                                        onChange={handleSearch}
                                        style={{ 
                                            fontSize: '13px',
                                            fontWeight: '500',
                                            color: '#1e293b',
                                            padding: '6px 40px 6px 10px',
                                            width: '100%'
                                        }}
                                    />
                                    <Button 
                                        variant="outline-primary" 
                                        size="sm"
                                        className="position-absolute"
                                        style={{
                                            border: 'none',
                                            background: 'transparent',
                                            color: '#0552AA',
                                            padding: '6px',
                                            borderRadius: '50%',
                                            transition: 'all 0.2s ease',
                                            right: '6px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            width: '28px',
                                            height: '28px'
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.background = '#f1f5f9';
                                            e.currentTarget.style.color = '#044089';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.background = 'transparent';
                                            e.currentTarget.style.color = '#0552AA';
                                        }}
                                    >
                                        <FaSearch size={12} />
                                    </Button>
                                </div>

                                {/* Dropdown Suggestions */}
                                {results.length > 0 && (
                                    <div
                                        className="position-absolute bg-white border rounded shadow-sm mt-1 w-100"
                                        style={{ zIndex: 1000 }}
                                    >
                                        {results.map((item) => (
                                            <Link
                                                key={item.id}
                                                to={`/product/${item.id}`}
                                                className="d-block px-3 py-2 text-dark text-decoration-none"
                                                onClick={() => setResults([])}
                                            >
                                                {item.name}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                        </div>
                    </Col>

                    {/* Right Side - Navigation + Wishlist + Cart + User */}
                        <Col md={5} className="d-flex align-items-center justify-content-end" style={{ flex: '1', minWidth: '0' }}>
                        {/* Enhanced Navigation Links */}
                            <div className="nav-merged-links me-2" style={{ marginLeft: '-30px', flexShrink: 0 }}>
                            {navigationItems.map((item) => (
                                <Link 
                                    key={item.path}
                                    to={item.path} 
                                    className={`nav-link text-decoration-none ${
                                        isActiveRoute(item.path) 
                                            ? 'active-route' 
                                            : ''
                                    }`}
                                    style={{ 
                                        position: 'relative',
                                        display: 'flex',
                                        alignItems: 'center',
                                            gap: '2px',
                                            padding: '2px 4px',
                                            borderRadius: '8px',
                                            background: isActiveRoute(item.path) 
                                                ? 'linear-gradient(135deg, #0552AA 0%, #044089 100%)' 
                                                : 'transparent',
                                            color: isActiveRoute(item.path) ? 'white' : '#64748b',
                                            fontWeight: '500',
                                            fontSize: '0.9rem',
                                            boxShadow: isActiveRoute(item.path) 
                                                ? '0 2px 8px rgba(5, 82, 170, 0.3)' 
                                                : 'none',
                                            border: isActiveRoute(item.path) 
                                                ? '1px solid rgba(255, 255, 255, 0.2)' 
                                                : '1px solid transparent',
                                            transition: 'all 0.3s ease'
                                        }}
                                        onMouseEnter={(e) => {
                                            if (!isActiveRoute(item.path)) {
                                                e.currentTarget.style.background = '#f1f5f9';
                                                e.currentTarget.style.color = '#0552AA';
                                                e.currentTarget.style.transform = 'translateY(-1px)';
                                                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (!isActiveRoute(item.path)) {
                                                e.currentTarget.style.background = 'transparent';
                                                e.currentTarget.style.color = '#64748b';
                                                e.currentTarget.style.transform = 'translateY(0)';
                                                e.currentTarget.style.boxShadow = 'none';
                                            }
                                        }}
                                    >
                                        <item.icon size={14} />
                                    <span>{item.label}</span>
                                </Link>
                            ))}
                        </div>

                            {/* Wishlist Link */}
                            <Link to="/Wishlist" className="text-decoration-none me-1" style={{
                                position: 'relative',
                                display: 'flex',
                                alignItems: 'center',
                                marginLeft: '2px',
                                gap: '2px',
                                padding: '3px 5px',
                                borderRadius: '8px',
                                background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
                                color: '#dc2626',
                                border: '1px solid #fecaca',
                                transition: 'all 0.3s ease',
                                fontSize: '0.8rem',
                                fontWeight: '500',
                                whiteSpace: 'nowrap'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'linear-gradient(135deg, #fecaca 0%, #fca5a5 100%)';
                                e.currentTarget.style.color = '#b91c1c';
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 6px 20px rgba(220, 38, 38, 0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)';
                                e.currentTarget.style.color = '#dc2626';
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}>
                                <FaHeart size={14} />
                                <span className="d-none d-md-inline">Wishlist</span>
                            {wishListItem.length > 0 && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '-6px',
                                        right: '-2px',
                                        background: '#dc2626',
                                        color: 'white',
                                        borderRadius: '50%',
                                        width: '16px',
                                        height: '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '9px',
                                        fontWeight: 'bold'
                                    }}>{wishListItem.length}</div>
                            )}
                        </Link>

                            {/* Cart Link */}
                            <Link to="/cart" className="text-decoration-none me-1" style={{
                                position: 'relative',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '2px',
                                padding: '3px 5px',
                                borderRadius: '8px',
                                background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                                color: '#16a34a',
                                border: '1px solid #bbf7d0',
                                transition: 'all 0.3s ease',
                                fontSize: '0.8rem',
                                fontWeight: '500',
                                whiteSpace: 'nowrap'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'linear-gradient(135deg, #bbf7d0 0%, #86efac 100%)';
                                e.currentTarget.style.color = '#15803d';
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = '0 6px 20px rgba(22, 163, 74, 0.2)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)';
                                e.currentTarget.style.color = '#16a34a';
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}>
                                <FaShoppingCart size={14} />
                                <span className="d-none d-md-inline">Cart</span>
                            {cartItem.length > 0 && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '-6px',
                                        right: '-2px',
                                        background: '#16a34a',
                                        color: 'white',
                                        borderRadius: '50%',
                                        width: '16px',
                                        height: '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '9px',
                                        fontWeight: 'bold'
                                    }}>{cartItem.length}</div>
                            )}
                        </Link>

                            {/* User Profile Link */}
                            <div className="d-flex align-items-center">
                                {userData ? (
                                    <div className="d-flex align-items-center">
                                        <Dropdown align="end">
                                            <Dropdown.Toggle
                                                as="div"
                                                style={{
                                                    background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
                                                    border: '1px solid #e9d5ff',
                                                    borderRadius: '6px',
                                                    padding: '2px 4px',
                                                    transition: 'all 0.3s ease',
                                                    zIndex: 99999,
                                                    maxWidth: '100px',
                                                    minWidth: '60px',
                                                    flexShrink: 0,
                                                    position: 'relative',
                                                    cursor: 'pointer'
                                                }}
                                                className="d-flex align-items-center"
                                            >
                                                <div className="d-flex align-items-center">
                                                    <div className="rounded-circle me-1" style={{
                                                        width: '28px',
                                                        height: '28px',
                                                        overflow: 'hidden',
                                                        border: '2px solid #e2e8f0'
                                                    }}>
                                                        <img src={userData?.profilePicture || "/Img/user.png"} alt="" style={{
                                                            width: '100%',
                                                            height: '100%',
                                                            objectFit: 'cover'
                                                        }} />
                                                    </div>
                                                    <div className="d-none d-md-block">
                                                        <div style={{ fontSize: "11px", fontWeight: '500', color: '#1e293b', whiteSpace: 'nowrap', maxWidth: '70px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                            {userData?.name || 'User'}
                                                        </div>
                                                    </div>
                                        </div>
                                            </Dropdown.Toggle>

                                            <Dropdown.Menu style={{ zIndex: 99999 }}>
                                                <Dropdown.Item as={Link} to="/profile" style={{ color: '#7c3aed', fontWeight: '500' }}>
                                                <FaUser className="me-2" />
                                                    My Profile
                                                </Dropdown.Item>
                                                <Dropdown.Item as={Link} to="/orders" style={{ color: '#7c3aed', fontWeight: '500' }}>
                                                    <FaShoppingCart className="me-2" />
                                                    My Orders
                                                </Dropdown.Item>
                                                <Dropdown.Divider />
                                                <Dropdown.Item onClick={handleLogout} style={{ color: '#dc2626', fontWeight: '500' }}>
                                                Logout
                                                </Dropdown.Item>
                                            </Dropdown.Menu>
                                        </Dropdown>
                                </div>
                            ) : (
                                    <Button 
                                        onClick={() => setShowLoginModal(true)}
                                        style={{
                                            background: "linear-gradient(135deg, #0552AA 0%, #044089 100%)",
                                            border: 'none',
                                            fontWeight: '600',
                                            padding: '6px 12px',
                                            borderRadius: '8px',
                                            fontSize: '0.8rem',
                                            boxShadow: '0 4px 12px rgba(5, 82, 170, 0.3)',
                                            transition: 'all 0.3s ease',
                                            whiteSpace: 'nowrap'
                                        }}
                                        onMouseOver={(e) => {
                                            e.currentTarget.style.background = 'linear-gradient(135deg, #044089 0%, #033d7a 100%)';
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                            e.currentTarget.style.boxShadow = '0 6px 20px rgba(5, 82, 170, 0.4)';
                                        }}
                                        onMouseOut={(e) => {
                                            e.currentTarget.style.background = 'linear-gradient(135deg, #0552AA 0%, #044089 100%)';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(5, 82, 170, 0.3)';
                                        }}
                                    >
                                        Sign in / Sign up
                                    </Button>
                                )}
                            </div>
                        </Col>
                    </Row>

                    {/* Mobile Navigation */}
                    <Row className="d-md-none my-2">
                        <Col className="text-center">
                            <Button
                                variant="outline-primary"
                                onClick={handleShow}
                                className="w-100"
                                style={{
                                    border: '2px solid #0552AA',
                                    color: '#0552AA',
                                    fontWeight: '600',
                                    padding: '12px',
                                    borderRadius: '12px',
                                    background: 'white'
                                }}
                            >
                                <FaBars className="me-2" />
                                Menu
                            </Button>
                        </Col>
                    </Row>

                    {/* Mobile Navigation Links */}
                    <Row className="d-md-none mb-2">
                        <Col>
                            <div className="d-flex justify-content-center gap-2">
                            {navigationItems.map((item) => (
                                <Link 
                                    key={item.path}
                                    to={item.path} 
                                        className={`nav-link text-decoration-none text-center ${
                                            isActiveRoute(item.path) ? 'active' : ''
                                    }`}
                                    style={{ 
                                            padding: '8px 12px',
                                            borderRadius: '8px',
                                            background: isActiveRoute(item.path) ? '#0552AA' : 'transparent',
                                            color: isActiveRoute(item.path) ? 'white' : '#64748b',
                                            fontSize: '0.8rem',
                                            fontWeight: '500',
                                            minWidth: '60px'
                                        }}
                                    >
                                        <div className="d-flex flex-column align-items-center">
                                            <item.icon size={16} />
                                            <small className="mt-1">{item.label}</small>
                                        </div>
                                </Link>
                            ))}
                        </div>
                        </Col>
                    </Row>
                </div>

                {/* Mobile Offcanvas */}
                <Offcanvas show={show} onHide={handleClose} placement="end" style={{ width: '280px' }}>
                    <Offcanvas.Header closeButton>
                        <Offcanvas.Title>Menu</Offcanvas.Title>
                    </Offcanvas.Header>
                    <Offcanvas.Body>
                        <div className="d-flex flex-column gap-3">
                            {userData ? (
                                <div>
                                    <div className="d-flex align-items-center mb-3">
                                        <div className="rounded-circle me-3" style={{
                                            width: '50px',
                                            height: '50px',
                                            overflow: 'hidden',
                                            border: '3px solid #e2e8f0'
                                        }}>
                                            <img src={userData?.profilePicture || "/Img/user.png"} alt="" />
                                        </div>
                                        <div className='d-block '>
                                            <div className='' style={{ fontSize: "15px", whiteSpace: 'nowrap', fontWeight: '500' }}>Welcome, {userData?.name || 'User'}</div>
                                        </div>
                                    </div>
                                    <div className="profile-divider" />
                                    <div className="d-flex align-items-center py-2 px-3 rounded" style={{ background: '#f8fafc', cursor: 'pointer' }}>
                                        <FaUser className="me-3" style={{ color: '#0552AA' }} />
                                        <span className="fw-semibold">My Profile ({userData?.name || 'User'})</span>
                                    </div>
                                    <div className="profile-divider" />
                                    <div className="d-flex align-items-center py-2 px-3 rounded" style={{ background: '#fef2f2', cursor: 'pointer' }} onClick={handleLogout}>
                                        <span className="fw-semibold">Logout</span>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <div className="d-flex align-items-center mb-3">
                                        <div className="rounded-circle me-3" style={{
                                            width: '50px',
                                            height: '50px',
                                            overflow: 'hidden',
                                            border: '3px solid #e2e8f0'
                                        }}>
                                        <img src="/Img/user.png" alt="" />
                                    </div>
                                        <div className='d-block'>
                                            <div className='' style={{ fontSize: "15px", fontWeight: '500' }}>Welcome</div>
                                            <span style={{ fontSize: "12px", color: "#0552aa" }} >SING IN</span>
                                        </div>
                                    </div>
                                    <div className="profile-divider" />
                                    <div className="d-flex justify-content-center">
                                        <button 
                                            className="btn btn-primary px-3 py-2" 
                                            style={{ 
                                                borderRadius: '8px', 
                                                fontWeight: '600',
                                                fontSize: '0.8rem',
                                                whiteSpace: 'nowrap'
                                            }}
                                            onClick={() => setShowLoginModal(true)}
                                        >
                                            Sign In / Sign Up
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </Offcanvas.Body>
                </Offcanvas>
            </Container>
            
            {/* Login Modal */}
            <LoginModal 
                show={showLoginModal} 
                onHide={() => setShowLoginModal(false)} 
            />
        </header>
    );
};

export default Header;