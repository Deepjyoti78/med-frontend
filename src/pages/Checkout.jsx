import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Spinner } from 'react-bootstrap';
import { useCart } from '../context/Cartcontext';
import { useUser } from '../context/UserContext';
import { useCoupon } from '../context/CouponContext';
import { placeOrder, API_BASE_URL } from '../context/ApiService';
import { addAddress, getAddresses } from '../context/ProfileService';
import { Link, useNavigate } from 'react-router-dom';
import { 
    FaMapMarkerAlt, 
    FaUser, 
    FaPhone, 
    FaEnvelope, 
    FaHome, 
    FaBriefcase,
    FaCheck,
    FaArrowLeft,
    FaCreditCard,
    FaLock,
    FaSave
} from 'react-icons/fa';
import CouponInput from '../components/CouponInput';
import DiscountDisplay from '../components/DiscountDisplay';
import BackendStatus from '../components/BackendStatus';
import '../styles/checkout-styles.css';

function Checkout() {
    const { cartItem, TotalCartPrice, loading } = useCart();
    const { userData, isLoggedIn, validateToken, handleInvalidToken } = useUser();
    const { appliedCoupon, calculateDiscount, calculateFinalTotal } = useCoupon();
    const navigate = useNavigate();
    
    // Form states
    const [billingAddress, setBillingAddress] = useState({
        firstName: userData?.name?.split(' ')[0] || '',
        lastName: userData?.name?.split(' ').slice(1).join(' ') || '',
        email: userData?.email || '',
        phone: userData?.mobile || '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'India',
        addressType: 'home'
    });
    
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [orderNotes, setOrderNotes] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [errors, setErrors] = useState({});
    
    // Address management states
    const [savedAddresses, setSavedAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState(null);
    const [showAddressSelector, setShowAddressSelector] = useState(false);
    const [addressLoading, setAddressLoading] = useState(false);

    // Calculate totals
    const subtotal = TotalCartPrice ? TotalCartPrice() : 0;
    const shipping = subtotal > 500 ? 0 : 50;
    const tax = 0;
    const discount = appliedCoupon ? calculateDiscount(subtotal) : 0;
    const total = calculateFinalTotal(subtotal + shipping + tax);

    // Check authentication token validity
    useEffect(() => {
        const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
        
        if (!isLoggedIn) {
            // Check if user has a valid token but isLoggedIn is false
            if (token) {
                console.log('🔍 Found token but user not logged in, validating...');
                validateToken().then(isValid => {
                    if (isValid) {
                        console.log('✅ Token is valid, user should be logged in');
                        // The UserContext should handle this, but let's ensure it
                        window.location.reload();
                    } else {
                        console.log('🚫 Token is invalid, redirecting to home');
                        navigate('/');
                    }
                });
            } else {
                console.log('🚫 User not logged in and no token, redirecting to home');
                navigate('/');
            }
            return;
        }
        
        if (!token) {
            console.log('🚫 No authentication token found, redirecting to login');
            navigate('/login');
            return;
        }
        
        if (cartItem.length === 0) {
            console.log('🚫 Cart is empty, redirecting to cart page');
            navigate('/cart');
            return;
        }
        
        console.log('✅ Authentication check passed, user can proceed to checkout');
    }, [isLoggedIn, cartItem.length, navigate, validateToken]);

    // Load saved addresses on component mount
    useEffect(() => {
        loadSavedAddresses();
    }, []);

    // Load saved addresses from API and localStorage
    const loadSavedAddresses = async () => {
        setAddressLoading(true);
        try {
            const response = await getAddresses();
            if (response.success && response.data) {
                setSavedAddresses(response.data);
                console.log('✅ Loaded saved addresses:', response.data);
                
                // Auto-fill with the most recent address if available
                if (response.data.length > 0) {
                    const mostRecentAddress = response.data[0]; // Assuming first is most recent
                    setBillingAddress(prev => ({
                        ...prev,
                        firstName: mostRecentAddress.name?.split(' ')[0] || prev.firstName,
                        lastName: mostRecentAddress.name?.split(' ').slice(1).join(' ') || prev.lastName,
                        phone: mostRecentAddress.phone || prev.phone,
                        address: mostRecentAddress.address || prev.address,
                        city: mostRecentAddress.city || prev.city,
                        state: mostRecentAddress.state || prev.state,
                        zipCode: mostRecentAddress.pincode || prev.zipCode,
                        addressType: mostRecentAddress.type?.toLowerCase() || prev.addressType
                    }));
                    setSelectedAddressId(mostRecentAddress.id);
                }
            }
        } catch (error) {
            console.error('Error loading saved addresses:', error);
            // Try to load from localStorage as fallback
            const localAddresses = JSON.parse(localStorage.getItem('userAddresses') || '[]');
            if (localAddresses.length > 0) {
                setSavedAddresses(localAddresses);
                const mostRecentAddress = localAddresses[0];
                setBillingAddress(prev => ({
                    ...prev,
                    firstName: mostRecentAddress.name?.split(' ')[0] || prev.firstName,
                    lastName: mostRecentAddress.name?.split(' ').slice(1).join(' ') || prev.lastName,
                    phone: mostRecentAddress.phone || prev.phone,
                    address: mostRecentAddress.address || prev.address,
                    city: mostRecentAddress.city || prev.city,
                    state: mostRecentAddress.state || prev.state,
                    zipCode: mostRecentAddress.pincode || prev.zipCode,
                    addressType: mostRecentAddress.type?.toLowerCase() || prev.addressType
                }));
                setSelectedAddressId(mostRecentAddress.id);
            }
        } finally {
            setAddressLoading(false);
        }
    };

    // Handle address selection
    const handleAddressSelect = (address) => {
        setBillingAddress(prev => ({
            ...prev,
            firstName: address.name?.split(' ')[0] || prev.firstName,
            lastName: address.name?.split(' ').slice(1).join(' ') || prev.lastName,
            phone: address.phone || prev.phone,
            address: address.address || prev.address,
            city: address.city || prev.city,
            state: address.state || prev.state,
            zipCode: address.pincode || prev.zipCode,
            addressType: address.type?.toLowerCase() || prev.addressType
        }));
        setSelectedAddressId(address.id);
        setShowAddressSelector(false);
    };

    // Save current address
    const saveCurrentAddress = async () => {
        try {
            const addressData = {
                name: `${billingAddress.firstName} ${billingAddress.lastName}`.trim(),
                phone: billingAddress.phone,
                address: billingAddress.address,
                city: billingAddress.city,
                state: billingAddress.state,
                pincode: billingAddress.zipCode,
                type: billingAddress.addressType
            };

            const result = await addAddress(addressData);
            if (result.success) {
                console.log('✅ Address saved successfully');
                // Reload addresses to get the updated list
                await loadSavedAddresses();
            } else {
                console.warn('⚠️ Address saving failed, but continuing with order');
            }
        } catch (error) {
            console.warn('⚠️ Error saving address, but continuing with order:', error);
            // Don't fail the order if address saving fails
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setBillingAddress(prev => ({
            ...prev,
            [name]: value
        }));
        
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!billingAddress.firstName.trim()) newErrors.firstName = 'First name is required';
        if (!billingAddress.lastName.trim()) newErrors.lastName = 'Last name is required';
        if (!billingAddress.email.trim()) newErrors.email = 'Email is required';
        if (!billingAddress.phone.trim()) newErrors.phone = 'Phone number is required';
        if (!billingAddress.address.trim()) newErrors.address = 'Address is required';
        if (!billingAddress.city.trim()) newErrors.city = 'City is required';
        if (!billingAddress.state.trim()) newErrors.state = 'State is required';
        if (!billingAddress.zipCode.trim()) newErrors.zipCode = 'ZIP code is required';
        
        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (billingAddress.email && !emailRegex.test(billingAddress.email)) {
            newErrors.email = 'Please enter a valid email address';
        }
        
        // Phone validation
        const phoneRegex = /^[6-9]\d{9}$/;
        if (billingAddress.phone && !phoneRegex.test(billingAddress.phone)) {
            newErrors.phone = 'Please enter a valid 10-digit phone number';
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Function to place order with retry mechanism
    const placeOrderWithRetry = async (orderData, token, retryCount = 0) => {
        const maxRetries = 2;
        
        try {
            console.log(`🔄 Attempting order placement (attempt ${retryCount + 1}/${maxRetries + 1})`);
            console.log(`🔑 Using token: ${token.substring(0, 20)}...`);
            
            const response = await fetch(`${API_BASE_URL}/orders/place/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(orderData)
            });

            if (!response.ok) {
                if (response.status === 401) {
                    console.log('🔑 Token expired during order placement');
                    
                    // If we have retries left, try to validate and refresh token
                    if (retryCount < maxRetries) {
                        console.log('🔄 Attempting token validation and retry...');
                        const isTokenValid = await validateToken();
                        
                        if (isTokenValid) {
                            // Get fresh token and retry
                            const freshToken = localStorage.getItem('Access') || localStorage.getItem('accessToken');
                            if (freshToken && freshToken !== token) {
                                console.log('🔄 Using fresh token for retry');
                                return placeOrderWithRetry(orderData, freshToken, retryCount + 1);
                            }
                        }
                    }
                    
                    // Clear tokens and throw error
                    localStorage.removeItem('Access');
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('userData');
                    throw new Error('Your session has expired. Please log in again.');
                }
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            return response.json();
        } catch (error) {
            if (retryCount < maxRetries && error.message.includes('session has expired')) {
                console.log('🔄 Retrying order placement after token refresh...');
                const freshToken = localStorage.getItem('Access') || localStorage.getItem('accessToken');
                if (freshToken) {
                    return placeOrderWithRetry(orderData, freshToken, retryCount + 1);
                }
            }
            throw error;
        }
    };

    const handlePlaceOrder = async () => {
        if (!validateForm()) {
            return;
        }

        // Check if token exists and is valid before proceeding
        const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
        if (!token) {
            console.log('❌ No token found, redirecting to login');
            setErrors({ 
                general: 'Please log in to place your order.',
                redirectToLogin: true 
            });
            
            setTimeout(() => {
                navigate('/login');
            }, 3000);
            
            return;
        }

        // Validate token before proceeding (with fallback)
        console.log('🔍 Validating token before order placement...');
        const isTokenValid = await validateToken();
        if (!isTokenValid) {
            console.log('❌ Token validation failed, but checking if token exists...');
            
            // Fallback: If we have a token but validation failed, try to proceed anyway
            // This handles cases where the validation endpoint is down but token is valid
            if (token && token.length > 10) {
                console.log('⚠️ Token validation failed but token exists, proceeding with order placement');
                console.log('⚠️ This may be due to validation endpoint issues');
            } else {
                console.log('❌ No valid token found, redirecting to login');
                setErrors({ 
                    general: 'Your session has expired. Please log in again.',
                    redirectToLogin: true 
                });
                
                setTimeout(() => {
                    navigate('/login');
                }, 3000);
                
                return;
            }
        } else {
            console.log('✅ Token validated successfully, proceeding with order placement');
        }
        
        // Set processing state
        setIsProcessing(true);
        setErrors({});
        
        try {
            // Get cart items from context
            const cartItems = cartItem || [];
            console.log('🛒 Cart items for order:', cartItems);
            
            // Calculate totals
            const subtotal = cartItems.reduce((sum, item) => {
                const price = parseFloat(item.product?.price || item.price || 0);
                const quantity = parseInt(item.quantity || 1);
                return sum + (price * quantity);
            }, 0);
            
            const shipping = subtotal > 500 ? 0 : 50;
            const tax = subtotal * 0.18;
            const discount = appliedCoupon ? subtotal * 0.1 : 0;
            const total = subtotal + shipping + tax - discount;
            
            console.log('💰 Order totals:', { subtotal, shipping, tax, discount, total });
            
            const orderData = {
                billing_address: {
                    first_name: billingAddress.firstName,
                    last_name: billingAddress.lastName,
                    email: billingAddress.email,
                    phone: billingAddress.phone,
                    address: billingAddress.address,
                    city: billingAddress.city,
                    state: billingAddress.state,
                    zip_code: billingAddress.zipCode,
                    address_type: billingAddress.addressType.toUpperCase()
                },
                payment_method: paymentMethod.toUpperCase(),
                coupon_code: appliedCoupon?.code || null,
                order_notes: orderNotes || null,
                // Include cart items in order data
                items: cartItems.map(item => ({
                    product_id: item.product?.id || item.id,
                    product_name: item.product?.name || item.name,
                    quantity: item.quantity || 1,
                    price: parseFloat(item.product?.price || item.price || 0)
                })),
                subtotal: subtotal,
                shipping: shipping,
                tax: tax,
                discount_amount: discount,
                total: total
            };

            console.log('🛒 Placing order with data:', orderData);

            // Add timeout to prevent infinite loading
            const timeoutPromise = new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Order placement timeout after 30 seconds')), 30000)
            );

            // Use direct API call with retry mechanism
            const response = await Promise.race([
                placeOrderWithRetry(orderData, token),
                timeoutPromise
            ]);
            console.log('✅ Order placed successfully via API service:', response);
            
            if (response) {
                console.log('✅ Order placed successfully:', response);
                
                // Store order data for success page
                localStorage.setItem('lastOrder', JSON.stringify(response));
                
                // Save billing address to user's profile (optional)
                try {
                    const addressSaved = await saveBillingAddressToProfile(billingAddress);
                    if (addressSaved) {
                        console.log('✅ Billing address saved to profile');
                    }
                } catch (addressError) {
                    console.error('❌ Error saving billing address:', addressError);
                    // Don't fail the order if address saving fails
                }

                // Don't clear cart immediately - let order success page load the data first
                // Cart will be cleared after order success page loads the data
                console.log('✅ Order placed successfully, cart will be cleared after order success page loads');
                
                // Redirect to success page
                navigate('/order-success');
            } else {
                throw new Error('No order data received from server');
            }
            
        } catch (error) {
            console.error('❌ Error placing order:', error);
            
            if (error.message === 'Order placement timeout after 30 seconds') {
                setErrors({ general: 'Order placement is taking too long. Please try again.' });
            } else if (error.response?.status === 401) {
                console.log('🔑 Authentication failed during order placement');
                localStorage.removeItem('Access');
                localStorage.removeItem('accessToken');
                localStorage.removeItem('userData');
                
                setErrors({ 
                    general: 'Authentication failed. Please try again or log in again.',
                    redirectToLogin: false
                });
            } else if (error.response?.status === 400) {
                setErrors({ general: 'Invalid order data. Please check your information and try again.' });
            } else if (error.response?.status >= 500) {
                setErrors({ general: 'Server error. Please try again later.' });
            } else {
                setErrors({ general: error.message || 'Failed to place order. Please try again.' });
            }
        } finally {
            setIsProcessing(false);
        }
    };

    // Function to save billing address to user's address book
    const saveBillingAddressToProfile = async (billingData) => {
        try {
            console.log('💾 Saving billing address to profile...');
            
            const addressData = {
                name: `${billingData.firstName} ${billingData.lastName}`.trim(),
                phone: billingData.phone,
                address: billingData.address,
                locality: billingData.city, // Using city as locality
                city: billingData.city,
                state: billingData.state,
                pincode: billingData.zipCode,
                type: billingData.addressType.toLowerCase(),
                is_default: false // Don't set as default automatically
            };
            
            console.log('📍 Address data to save:', addressData);
            
            const result = await addAddress(addressData);
            
            if (result.success) {
                console.log('✅ Billing address saved to profile successfully');
                return true;
            } else {
                console.warn('⚠️ Failed to save billing address to profile:', result.message);
                return false;
            }
        } catch (error) {
            console.error('❌ Error saving billing address to profile:', error);
            return false;
        }
    };


    if (!isLoggedIn) {
        return (
            <Container className="my-5 text-center">
                <div className="py-5">
                    <h3>Please log in to continue</h3>
                    <p className="text-muted">You need to be logged in to place an order.</p>
                    <Button 
                        variant="primary" 
                        onClick={() => navigate('/')}
                        className="mt-3"
                    >
                        Go to Home
                    </Button>
                </div>
            </Container>
        );
    }

    if (cartItem.length === 0) {
        return (
            <Container className="my-5 text-center">
                <div className="py-5">
                    <h3>Your cart is empty</h3>
                    <p className="text-muted">Add some items to your cart before placing an order.</p>
                    <Button 
                        variant="primary" 
                        onClick={() => navigate('/product')}
                        className="mt-3"
                    >
                        Browse Products
                    </Button>
                </div>
            </Container>
        );
    }

    return (
        <div className="checkout-page">
            <Container className="py-4">
                {/* Backend Status */}
                <BackendStatus />
                
                <Row className="justify-content-center">
                    <Col lg={10}>
                        {/* Header */}
                        <div className="checkout-header mb-4">
                            <Link to="/cart" className="back-link">
                                <FaArrowLeft className="me-2" />
                                Back to Cart
                            </Link>
                            <h2 className="checkout-title">Checkout</h2>
                        </div>

                        <Row className="g-4">
                            {/* Left Column - Billing Address & Payment */}
                            <Col lg={7}>
                                {/* Billing Address */}
                                <Card className="checkout-card mb-4">
                                    <Card.Header className="checkout-card-header">
                                        <div className="d-flex justify-content-between align-items-center">
                                            <h5 className="mb-0">
                                                <FaMapMarkerAlt className="me-2" />
                                                Billing Address
                                            </h5>
                                            <div className="d-flex gap-2">
                                                {savedAddresses.length > 0 && (
                                                    <Button
                                                        variant="outline-primary"
                                                        size="sm"
                                                        onClick={() => setShowAddressSelector(!showAddressSelector)}
                                                        className="address-action-btn select-btn"
                                                    >
                                                        <FaMapMarkerAlt className="me-1" />
                                                        {showAddressSelector ? 'Hide' : 'Select'} Saved Address
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="outline-success"
                                                    size="sm"
                                                    onClick={saveCurrentAddress}
                                                    className="address-action-btn save-btn"
                                                >
                                                    <FaSave className="me-1" />
                                                    Save Current Address
                                                </Button>
                                            </div>
                                        </div>
                                    </Card.Header>
                                    
                                    {/* Address Selector */}
                                    {showAddressSelector && savedAddresses.length > 0 && (
                                        <div className="address-selector">
                                            <h6 className="mb-3 fw-bold">Select Saved Address</h6>
                                            <Row className="g-3">
                                                {savedAddresses.map((address) => (
                                                    <Col key={address.id} md={6}>
                                                        <Card 
                                                            className={`address-card h-100 ${selectedAddressId === address.id ? 'selected' : ''}`}
                                                            onClick={() => handleAddressSelect(address)}
                                                        >
                                                            <Card.Body>
                                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                                    <h6 className="address-name mb-1">{address.name}</h6>
                                                                    <Badge 
                                                                        bg={address.type === 'home' ? 'primary' : 'secondary'}
                                                                        className="address-type-badge"
                                                                    >
                                                                        {address.type}
                                                                    </Badge>
                                                                </div>
                                                                <p className="address-details mb-1">{address.address}</p>
                                                                <p className="address-details mb-1">
                                                                    {address.city}, {address.state} - {address.pincode}
                                                                </p>
                                                                <p className="address-details mb-0">{address.phone}</p>
                                                            </Card.Body>
                                                        </Card>
                                                    </Col>
                                                ))}
                                            </Row>
                                        </div>
                                    )}
                                    
                                    <Card.Body>
                                        {addressLoading && (
                                            <div className="text-center py-3">
                                                <Spinner animation="border" size="sm" variant="primary" />
                                                <span className="ms-2">Loading saved addresses...</span>
                                            </div>
                                        )}
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>First Name *</Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        name="firstName"
                                                        value={billingAddress.firstName}
                                                        onChange={handleInputChange}
                                                        isInvalid={!!errors.firstName}
                                                        placeholder="Enter first name"
                                                    />
                                                    <Form.Control.Feedback type="invalid">
                                                        {errors.firstName}
                                                    </Form.Control.Feedback>
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>Last Name *</Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        name="lastName"
                                                        value={billingAddress.lastName}
                                                        onChange={handleInputChange}
                                                        isInvalid={!!errors.lastName}
                                                        placeholder="Enter last name"
                                                    />
                                                    <Form.Control.Feedback type="invalid">
                                                        {errors.lastName}
                                                    </Form.Control.Feedback>
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>Email *</Form.Label>
                                                    <Form.Control
                                                        type="email"
                                                        name="email"
                                                        value={billingAddress.email}
                                                        onChange={handleInputChange}
                                                        isInvalid={!!errors.email}
                                                        placeholder="Enter email address"
                                                    />
                                                    <Form.Control.Feedback type="invalid">
                                                        {errors.email}
                                                    </Form.Control.Feedback>
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>Phone *</Form.Label>
                                                    <Form.Control
                                                        type="tel"
                                                        name="phone"
                                                        value={billingAddress.phone}
                                                        onChange={handleInputChange}
                                                        isInvalid={!!errors.phone}
                                                        placeholder="Enter phone number"
                                                    />
                                                    <Form.Control.Feedback type="invalid">
                                                        {errors.phone}
                                                    </Form.Control.Feedback>
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Form.Group className="mb-3">
                                            <Form.Label>Address *</Form.Label>
                                            <Form.Control
                                                as="textarea"
                                                rows={2}
                                                name="address"
                                                value={billingAddress.address}
                                                onChange={handleInputChange}
                                                isInvalid={!!errors.address}
                                                placeholder="Enter street address"
                                            />
                                            <Form.Control.Feedback type="invalid">
                                                {errors.address}
                                            </Form.Control.Feedback>
                                        </Form.Group>

                                        <Row>
                                            <Col md={4}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>City *</Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        name="city"
                                                        value={billingAddress.city}
                                                        onChange={handleInputChange}
                                                        isInvalid={!!errors.city}
                                                        placeholder="Enter city"
                                                    />
                                                    <Form.Control.Feedback type="invalid">
                                                        {errors.city}
                                                    </Form.Control.Feedback>
                                                </Form.Group>
                                            </Col>
                                            <Col md={4}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>State *</Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        name="state"
                                                        value={billingAddress.state}
                                                        onChange={handleInputChange}
                                                        isInvalid={!!errors.state}
                                                        placeholder="Enter state"
                                                    />
                                                    <Form.Control.Feedback type="invalid">
                                                        {errors.state}
                                                    </Form.Control.Feedback>
                                                </Form.Group>
                                            </Col>
                                            <Col md={4}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>ZIP Code *</Form.Label>
                                                    <Form.Control
                                                        type="text"
                                                        name="zipCode"
                                                        value={billingAddress.zipCode}
                                                        onChange={handleInputChange}
                                                        isInvalid={!!errors.zipCode}
                                                        placeholder="Enter ZIP code"
                                                    />
                                                    <Form.Control.Feedback type="invalid">
                                                        {errors.zipCode}
                                                    </Form.Control.Feedback>
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Form.Group className="mb-3">
                                            <Form.Label>Address Type</Form.Label>
                                            <div className="address-type-options">
                                                <Form.Check
                                                    type="radio"
                                                    id="home"
                                                    name="addressType"
                                                    value="home"
                                                    checked={billingAddress.addressType === 'home'}
                                                    onChange={handleInputChange}
                                                    label={
                                                        <span className="d-flex align-items-center">
                                                            <FaHome className="me-2" />
                                                            Home
                                                        </span>
                                                    }
                                                />
                                                <Form.Check
                                                    type="radio"
                                                    id="work"
                                                    name="addressType"
                                                    value="work"
                                                    checked={billingAddress.addressType === 'work'}
                                                    onChange={handleInputChange}
                                                    label={
                                                        <span className="d-flex align-items-center">
                                                            <FaBriefcase className="me-2" />
                                                            Work
                                                        </span>
                                                    }
                                                />
                                            </div>
                                        </Form.Group>
                                    </Card.Body>
                                </Card>

                                {/* Payment Method */}
                                <Card className="checkout-card mb-4">
                                    <Card.Header className="checkout-card-header">
                                        <h5 className="mb-0">
                                            <FaCreditCard className="me-2" />
                                            Payment Method
                                        </h5>
                                    </Card.Header>
                                    <Card.Body>
                                        <Form.Group>
                                            <Form.Check
                                                type="radio"
                                                id="card"
                                                name="paymentMethod"
                                                value="card"
                                                checked={paymentMethod === 'card'}
                                                onChange={(e) => setPaymentMethod(e.target.value)}
                                                label="Credit/Debit Card"
                                            />
                                            <Form.Check
                                                type="radio"
                                                id="upi"
                                                name="paymentMethod"
                                                value="upi"
                                                checked={paymentMethod === 'upi'}
                                                onChange={(e) => setPaymentMethod(e.target.value)}
                                                label="UPI"
                                            />
                                            <Form.Check
                                                type="radio"
                                                id="cod"
                                                name="paymentMethod"
                                                value="cod"
                                                checked={paymentMethod === 'cod'}
                                                onChange={(e) => setPaymentMethod(e.target.value)}
                                                label="Cash on Delivery"
                                            />
                                        </Form.Group>
                                    </Card.Body>
                                </Card>

                                {/* Order Notes */}
                                <Card className="checkout-card">
                                    <Card.Header className="checkout-card-header">
                                        <h5 className="mb-0">Order Notes (Optional)</h5>
                                    </Card.Header>
                                    <Card.Body>
                                        <Form.Group>
                                            <Form.Control
                                                as="textarea"
                                                rows={3}
                                                value={orderNotes}
                                                onChange={(e) => setOrderNotes(e.target.value)}
                                                placeholder="Any special instructions for your order..."
                                            />
                                        </Form.Group>
                                    </Card.Body>
                                </Card>
                            </Col>

                            {/* Right Column - Order Summary */}
                            <Col lg={5}>
                                <Card className="checkout-card sticky-top">
                                    <Card.Header className="checkout-card-header">
                                        <h5 className="mb-0">Order Summary</h5>
                                    </Card.Header>
                                    <Card.Body>
                                        {/* Coupon Input */}
                                        <CouponInput 
                                            cartTotal={subtotal + shipping + tax}
                                            className="mb-3"
                                        />

                                        {/* Order Items */}
                                        <div className="order-items mb-3">
                                            {cartItem.map(item => (
                                                <div key={item.id} className="order-item">
                                                    <div className="order-item-image">
                                                        <img 
                                                            src={item.product?.image_url || item.product?.image || '/Img/productitem.png'} 
                                                            alt={item.product?.name} 
                                                        />
                                                    </div>
                                                    <div className="order-item-details">
                                                        <h6 className="order-item-name">
                                                            {item.product?.name}
                                                        </h6>
                                                        <p className="order-item-variant">
                                                            {item.product?.category?.name || item.product?.category} • {item.product?.brand?.name || item.product?.brand}
                                                        </p>
                                                        <div className="order-item-meta">
                                                            <span className="quantity">Qty: {item.quantity}</span>
                                                            <span className="price">₹{(Number(item.product?.price || 0) * item.quantity).toFixed(2)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Order Totals */}
                                        <div className="order-totals">
                                            <div className="total-row">
                                                <span>Subtotal</span>
                                                <span>₹{subtotal.toFixed(2)}</span>
                                            </div>
                                            <div className="total-row">
                                                <span>Shipping</span>
                                                <span>{shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}</span>
                                            </div>
                                            <div className="total-row">
                                                <span>Tax</span>
                                                <span>₹{tax.toFixed(2)}</span>
                                            </div>
                                            
                                            {/* Discount Display */}
                                            <DiscountDisplay 
                                                originalTotal={subtotal + shipping + tax}
                                                className="mb-2"
                                            />
                                            
                                            <div className="total-row final-total">
                                                <span>Total</span>
                                                <span>₹{total.toFixed(2)}</span>
                                            </div>
                                        </div>

                                        {/* Place Order Button */}
                                        <div className="place-order-section">
                                            {errors.general && (
                                                <Alert variant={errors.redirectToLogin ? "warning" : errors.showRetryButton ? "info" : errors.showSuccessMessage ? "success" : "danger"} className="mb-3">
                                                    <div className="d-flex justify-content-between align-items-center">
                                                        <div>
                                                            {errors.general}
                                                            {errors.redirectToLogin && (
                                                                <div className="mt-2">
                                                                    <small>You will be redirected to the login page in a few seconds...</small>
                                                                </div>
                                                            )}
                                                            {errors.showSuccessMessage && (
                                                                <div className="mt-2">
                                                                    <small>You will be redirected to the order confirmation page in a few seconds...</small>
                                                                </div>
                                                            )}
                                                        </div>
                                                        {errors.redirectToLogin && (
                                                            <Button 
                                                                variant="outline-primary" 
                                                                size="sm"
                                                                onClick={() => {
                                                                    handleInvalidToken();
                                                                    navigate('/login');
                                                                }}
                                                            >
                                                                Login Now
                                                            </Button>
                                                        )}
                                                        {errors.showRetryButton && (
                                                            <div className="d-flex gap-2">
                                                                <Button 
                                                                    variant="outline-primary" 
                                                                    size="sm"
                                                                    onClick={() => {
                                                                        setErrors({});
                                                                        window.location.reload();
                                                                    }}
                                                                >
                                                                    Refresh Page
                                                                </Button>
                                                                <Button 
                                                                    variant="outline-secondary" 
                                                                    size="sm"
                                                                    onClick={() => {
                                                                        setErrors({});
                                                                        navigate('/login');
                                                                    }}
                                                                >
                                                                    Login Again
                                                                </Button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </Alert>
                                            )}
                                            
                                            <Button 
                                                className="place-order-btn w-100"
                                                size="lg"
                                                onClick={handlePlaceOrder}
                                                disabled={isProcessing}
                                            >
                                                {isProcessing ? (
                                                    <>
                                                        <Spinner animation="border" size="sm" className="me-2" />
                                                        Processing Order...
                                                    </>
                                                ) : (
                                                    <>
                                                        <FaLock className="me-2" />
                                                        Place Order
                                                    </>
                                                )}
                                            </Button>
                                            
                                            <p className="security-note">
                                                <FaLock className="me-1" />
                                                Your payment information is secure and encrypted
                                            </p>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </Container>

        </div>
    );
}

export default Checkout;
