import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Spinner, Badge } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { 
    FaCheckCircle, 
    FaTruck, 
    FaCalendarAlt, 
    FaMapMarkerAlt,
    FaPhone,
    FaEnvelope,
    FaArrowLeft,
    FaHome,
    FaShoppingBag,
    FaReceipt,
    FaCreditCard,
    FaTag,
    FaBox
} from 'react-icons/fa';
import '../styles/order-success-styles.css';

function OrderSuccess() {
    const navigate = useNavigate();
    const location = useLocation();
    const { userData, isLoggedIn } = useUser();
    const [orderData, setOrderData] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        // Load order data from localStorage
        const timer = setTimeout(async () => {
            try {
                const storedOrder = localStorage.getItem('lastOrder');
                console.log('🔍 Loading order data from localStorage:', storedOrder);
                
                if (storedOrder) {
                    const order = JSON.parse(storedOrder);
                    console.log('✅ Parsed order data:', order);
                    
                    // Parse order items from the correct structure
                    let orderItems = [];
                    
                    console.log('🔍 Order structure analysis:', {
                        hasItems: !!order.items,
                        itemsType: typeof order.items,
                        itemsLength: order.items?.length,
                        itemsContent: order.items,
                        hasOrderItems: !!order.order?.items,
                        orderItemsType: typeof order.order?.items,
                        orderItemsLength: order.order?.items?.length,
                        orderItemsContent: order.order?.items
                    });
                    
                    // Debug: Check what's actually in localStorage
                    console.log('🔍 All localStorage keys:', Object.keys(localStorage));
                    console.log('🔍 Cart data in localStorage:', localStorage.getItem('cartItem'));
                    console.log('🔍 Last order data:', localStorage.getItem('lastOrder'));
                    
                    // Check if order has items array
                    if (order.items && Array.isArray(order.items) && order.items.length > 0) {
                        orderItems = order.items.map(item => ({
                            id: item.id || item.product_id || 'item-' + Math.random(),
                            name: item.product_name || item.name || 'Unknown Product',
                            quantity: item.quantity || 1,
                            price: parseFloat(item.price || 0),
                            image: item.image || item.product_image || item.product?.image || null
                        }));
                        console.log('✅ Using order items from API response:', orderItems);
                    } else if (order.order && order.order.items && Array.isArray(order.order.items) && order.order.items.length > 0) {
                        // Check if items are in order.order.items structure
                        console.log('🔍 Found items in order.order.items');
                        orderItems = order.order.items.map(item => ({
                            id: item.id || item.product_id || 'item-' + Math.random(),
                            name: item.product_name || item.name || 'Unknown Product',
                            quantity: item.quantity || 1,
                            price: parseFloat(item.price || 0),
                            image: item.image || item.product_image || item.product?.image || null
                        }));
                        console.log('✅ Using order.order.items:', orderItems);
                    } else {
                        console.log('⚠️ No items found in order.items, checking alternative structures...');
                        
                        // Check if items are in a different structure
                        if (order.order && order.order.items && Array.isArray(order.order.items) && order.order.items.length > 0) {
                            console.log('🔍 Found items in order.order.items');
                            orderItems = order.order.items.map(item => ({
                                id: item.id || item.product_id || 'item-' + Math.random(),
                                name: item.product_name || item.name || 'Unknown Product',
                                quantity: item.quantity || 1,
                                price: parseFloat(item.price || 0),
                                image: item.image || item.product_image || item.product?.image || null
                            }));
                            console.log('✅ Using order.order.items:', orderItems);
                        }
                    }
                    
                    // If we have fewer items than expected, try to get from cart data as fallback
                    const cartData = localStorage.getItem('cartItem') || localStorage.getItem('localCart');
                    if (cartData && (orderItems.length === 0 || orderItems.length < 4)) {
                        console.warn('⚠️ Order has fewer items than expected, checking cart for complete data...');
                        try {
                            const cartItems = JSON.parse(cartData);
                            if (cartItems && cartItems.length > 0) {
                                // Use cart items if we have more items than in order
                                if (cartItems.length > orderItems.length) {
                                    orderItems = cartItems.map(item => ({
                                        id: item.product?.id || item.id || 'cart-item-' + Math.random(),
                                        name: item.product?.name || item.name || 'Unknown Product',
                                        quantity: item.quantity || 1,
                                        price: parseFloat(item.product?.price || item.price || 0),
                                        image: item.product?.image || item.image || null
                                    }));
                                    console.log('✅ Using cart data as fallback for order items:', orderItems);
                                }
                            }
                        } catch (cartError) {
                            console.error('❌ Error parsing cart data:', cartError);
                        }
                    }
                    
                        // If still no items, create a minimal fallback with actual order data
                    if (orderItems.length === 0) {
                            console.warn('⚠️ No items found anywhere, creating minimal fallback...');
                            
                            // Try to create a meaningful fallback from order data
                            const fallbackSubtotal = orderSubtotal || order.order?.subtotal || 0;
                            const fallbackTotal = orderTotal || order.order?.total || 0;
                            
                            if (fallbackSubtotal > 0 || fallbackTotal > 0) {
                                orderItems = [{
                                    id: 'fallback',
                                    name: 'Order Items',
                                    quantity: 1,
                                    price: fallbackSubtotal || fallbackTotal
                                }];
                                console.log('✅ Created fallback with order totals:', orderItems);
                            } else {
                        orderItems = [{
                            id: 'fallback',
                            name: 'Order Items',
                            quantity: 1,
                                    price: 0
                                }];
                                console.log('✅ Created minimal fallback');
                            }
                        }
                    }
                    
                    // Use actual order totals from API response
                    const orderSubtotal = parseFloat(order.subtotal || order.order?.subtotal || 0);
                    const orderShipping = parseFloat(order.shipping || order.order?.shipping || 0);
                    const orderTax = parseFloat(order.tax || order.order?.tax || 0);
                    const orderDiscount = parseFloat(order.discount_amount || order.order?.discount_amount || 0);
                    const orderTotal = parseFloat(order.total || order.order?.total || 0);
                    
                    console.log('💰 Order totals from API:', {
                        subtotal: orderSubtotal,
                        shipping: orderShipping,
                        tax: orderTax,
                        discount: orderDiscount,
                        total: orderTotal
                    });
                    
                    // Calculate from items if order totals are 0 or invalid
                    const calculatedSubtotal = orderItems.reduce((sum, item) => sum + (parseFloat(item.price || 0) * (item.quantity || 1)), 0);
                    const calculatedShipping = orderSubtotal > 0 ? orderShipping : (calculatedSubtotal > 500 ? 0 : 50);
                    const calculatedTax = orderTax > 0 ? orderTax : (calculatedSubtotal * 0.18);
                    const calculatedDiscount = orderDiscount;
                    const calculatedTotal = orderTotal > 0 ? orderTotal : (calculatedSubtotal + calculatedShipping + calculatedTax - calculatedDiscount);
                    
                    console.log('💰 Calculated totals:', {
                        subtotal: calculatedSubtotal,
                        shipping: calculatedShipping,
                        tax: calculatedTax,
                        discount: calculatedDiscount,
                        total: calculatedTotal
                    });
                    
                    // Try to fetch product images if missing (with better error handling)
                    if (orderItems.length > 0) {
                        const itemsWithImages = await Promise.all(
                            orderItems.map(async (item) => {
                                // Skip API call if we already have an image or if item.id looks like a local ID
                                const itemIdStr = String(item.id || '');
                                if (item.image || itemIdStr.startsWith('local_') || itemIdStr.startsWith('cart-item-') || itemIdStr.startsWith('item-')) {
                                    return {
                                        ...item,
                                        image: item.image || '/Img/productitem.png'
                                    };
                                }
                                
                                try {
                                    // Only try to fetch if we have a valid product ID
                                    if (item.id && !isNaN(item.id) && item.id > 0) {
                                        const response = await fetch(`http://localhost:9005/api/store/products/${item.id}/`, {
                                            method: 'GET',
                                            headers: {
                                                'Content-Type': 'application/json',
                                            },
                                            signal: AbortSignal.timeout(3000) // 3 second timeout
                                        });
                                        
                                        if (response.ok) {
                                            const productData = await response.json();
                                            console.log('✅ Fetched product data for item:', item.name, productData);
                                            return {
                                                ...item,
                                                image: productData.image || productData.image_url || '/Img/productitem.png'
                                            };
                                        } else {
                                            console.log('⚠️ Product not found (404) for ID:', item.id, 'using fallback image');
                                        }
                                    }
                                } catch (error) {
                                    console.log('⚠️ Could not fetch product image for item:', item.name, error.message);
                                }
                                
                                return {
                                    ...item,
                                    image: item.image || '/Img/productitem.png'
                                };
                            })
                        );
                        orderItems = itemsWithImages;
                        console.log('✅ Enhanced order items with images:', orderItems);
                    }

                    setOrderData({
                        orderNumber: order.order_number || `ORD${String(Date.now()).slice(-6)}`,
                        status: order.status || 'PLACED',
                        paymentMethod: order.payment_method || 'COD',
                        subtotal: calculatedSubtotal,
                        shipping: calculatedShipping,
                        tax: calculatedTax,
                        discount: calculatedDiscount,
                        total: calculatedTotal,
                        estimatedDelivery: '2024-01-15',
                        items: orderItems,
                        billingAddress: {
                            firstName: order.billing_address?.first_name || userData?.first_name || 'Customer',
                            lastName: order.billing_address?.last_name || userData?.last_name || 'Name',
                            email: order.billing_address?.email || userData?.email || 'customer@example.com',
                            phone: order.billing_address?.phone || userData?.phone || '9876543210',
                            address: order.billing_address?.address || userData?.address || 'Sample Address',
                            city: order.billing_address?.city || userData?.city || 'Sample City',
                            state: order.billing_address?.state || userData?.state || 'Sample State',
                            zipCode: order.billing_address?.zip_code || userData?.zip_code || '12345'
                        },
                        createdAt: order.created_at || new Date().toISOString()
                    });
                    
                    // Clear cart after successfully loading order data
                    try {
                        localStorage.removeItem('cartItem');
                        localStorage.removeItem('localCart');
                        localStorage.setItem('cartCleared', 'true');
                        console.log('✅ Cart cleared after order success page loaded data');
                    } catch (cartError) {
                        console.error('❌ Error clearing cart:', cartError);
                    }
                } catch (error) {
            console.error('❌ Error loading order data:', error);
        } finally {
            setLoading(false);
        }
        }, 1500);

        return () => clearTimeout(timer);
    }, []);

    if (loading) {
        return (
            <div className="order-success-page">
                <Container className="py-5 text-center">
                    <Spinner animation="border" size="lg" />
                    <p className="mt-3">Loading your order details...</p>
                </Container>
            </div>
        );
    }

    if (!orderData) {
        return (
            <div className="order-success-page">
                <Container className="py-5 text-center">
                    <div className="error-message">
                        <h2>No order data found</h2>
                        <p>Please try placing your order again.</p>
                        <Button variant="primary" onClick={() => navigate('/')}>
                            Go to Home
                        </Button>
                    </div>
                </Container>
            </div>
        );
    }

    if (!orderData.items || !Array.isArray(orderData.items)) {
        console.warn('⚠️ Order data items is not an array:', orderData.items);
        orderData.items = [];
    }

    return (
        <div className="apple-order-success-page">
            <Container className="py-5">
                <Row className="justify-content-center">
                    <Col xl={10} lg={11} md={12}>
                        {/* Apple-Style Order Confirmation Card */}
                        <div className="apple-order-card">
                            <div className="success-header">
                                <div className="success-icon">
                                    <FaCheckCircle />
                                </div>
                                <h1>Order Placed Successfully!</h1>
                                <p className="success-message">
                                    Thank you for your order. We've received your order and will process it shortly.
                                </p>
                            </div>

                            {/* Order Details */}
                            <div className="order-details">
                                <div className="detail-row">
                                    <div className="detail-label">
                                        <FaTruck className="detail-icon" />
                                        Shipping to:
                                    </div>
                                    <div className="detail-value">
                                        {orderData.billingAddress?.city || 'Sample City'}, {orderData.billingAddress?.state || 'Sample State'}, {orderData.billingAddress?.zipCode || '12345'}
                                    </div>
                                </div>
                                <div className="detail-row">
                                    <div className="detail-label">
                                        <FaCalendarAlt className="detail-icon" />
                                        Order date:
                                    </div>
                                    <div className="detail-value">
                                        {new Date(orderData.createdAt).toLocaleDateString('en-GB')}
                                    </div>
                                </div>
                            </div>

                            {/* Track Order Button */}
                            <div className="track-section">
                                <Button 
                                    variant="success" 
                                    size="lg" 
                                    className="track-button"
                                    onClick={() => navigate('/track-order')}
                                >
                                    Track order
                                </Button>
                                <div className="track-id">
                                    Track ID: {orderData.orderNumber}
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
}

export default OrderSuccess;
                            
                            setOrderData({
                                orderNumber: `ORD${String(Date.now()).slice(-6)}`,
                                status: 'PLACED',
                                paymentMethod: 'COD',
                                subtotal: subtotal,
                                shipping: shipping,
                                tax: tax,
                                discount: 0,
                                total: total,
                                estimatedDelivery: '2024-01-15',
                                items: orderItems,
                                billingAddress: {
                                    firstName: userData?.first_name || 'Customer',
                                    lastName: userData?.last_name || 'Name',
                                    email: userData?.email || 'customer@example.com',
                                    phone: userData?.phone || '9876543210',
                                    address: userData?.address || 'Sample Address',
                                    city: userData?.city || 'Sample City',
                                    state: userData?.state || 'Sample State',
                                    zipCode: userData?.zip_code || '12345'
                                },
                                createdAt: new Date().toISOString()
                            });
                        } catch (cartError) {
                            console.error('❌ Error parsing cart data:', cartError);
                            // Use minimal fallback
                            setOrderData({
                                orderNumber: `ORD${String(Date.now()).slice(-6)}`,
                                status: 'PLACED',
                                paymentMethod: 'COD',
                                subtotal: 0,
                                shipping: 0,
                                tax: 0,
                                discount: 0,
                                total: 0,
                                estimatedDelivery: '2024-01-15',
                                items: [],
                                billingAddress: {
                                    firstName: userData?.first_name || 'Customer',
                                    lastName: userData?.last_name || 'Name',
                                    email: userData?.email || 'customer@example.com',
                                    phone: userData?.phone || '9876543210',
                                    address: userData?.address || 'Sample Address',
                                    city: userData?.city || 'Sample City',
                                    state: userData?.state || 'Sample State',
                                    zipCode: userData?.zip_code || '12345'
                                },
                                createdAt: new Date().toISOString()
                            });
                        }
                    } else {
                        console.warn('⚠️ No cart data found either');
                        // Use minimal fallback
                        setOrderData({
                            orderNumber: `ORD${String(Date.now()).slice(-6)}`,
                            status: 'PLACED',
                            paymentMethod: 'COD',
                            subtotal: 0,
                            shipping: 0,
                            tax: 0,
                            discount: 0,
                            total: 0,
                            estimatedDelivery: '2024-01-15',
                            items: [],
                            billingAddress: {
                                firstName: 'John',
                                lastName: 'Doe',
                                email: 'john@example.com',
                                phone: '9876543210',
                                address: '123 Main Street',
                                city: 'Mumbai',
                                state: 'Maharashtra',
                                zipCode: '400001'
                            },
                            createdAt: new Date().toISOString()
                        });
                    }
                }
            } catch (error) {
                console.error('❌ Error loading order data:', error);
                // Use minimal fallback
                setOrderData({
                    orderNumber: `ORD${String(Date.now()).slice(-6)}`,
                    status: 'PLACED',
                    paymentMethod: 'COD',
                    subtotal: 0,
                    shipping: 0,
                    tax: 0,
                    discount: 0,
                    total: 0,
                    estimatedDelivery: '2024-01-15',
                    items: [],
                    billingAddress: {
                        firstName: 'John',
                        lastName: 'Doe',
                        email: 'john@example.com',
                        phone: '9876543210',
                        address: '123 Main Street',
                        city: 'Mumbai',
                        state: 'Maharashtra',
                        zipCode: '400001'
                    },
                    createdAt: new Date().toISOString()
                });
            }
        } catch (error) {
            console.error('❌ Error loading order data:', error);
        } finally {
            setLoading(false);
        }
        }, 1500);

        return () => clearTimeout(timer);
    }, []);

    if (loading) {
        return (
            <div className="order-success-page">
                <Container className="py-5 text-center">
                    <Spinner animation="border" size="lg" />
                    <p className="mt-3">Loading your order details...</p>
                </Container>
            </div>
        );
    }

    if (!orderData) {
        return (
            <div className="order-success-page">
                <Container className="py-5 text-center">
                    <div className="error-message">
                        <h2>No order data found</h2>
                        <p>Please try placing your order again.</p>
                        <Button onClick={() => navigate('/')} variant="primary">
                            Go to Home
                        </Button>
                    </div>
                </Container>
            </div>
        );
    }

    // Additional safety check for items
    if (!orderData.items || !Array.isArray(orderData.items)) {
        console.warn('⚠️ Order data items is not an array:', orderData.items);
        orderData.items = [];
    }

    return (
        <div className="apple-order-success-page">
            <Container className="py-5">
                <Row className="justify-content-center">
                    <Col xl={10} lg={11} md={12}>
                        {/* Apple-Style Order Confirmation Card */}
                        <div className="apple-order-card">
                            {/* Brand Logo Header */}
                            <div className="brand-header">
                                <div className="brand-logo">
                                    <span className="logo-m">M</span> MediCare
                                </div>
                            </div>

                            {/* Thank You Message */}
                            <div className="thank-you-section">
                                <h1 className="thank-you-title">Thank you for ordering our product!</h1>
                            </div>

                            {/* Two Column Layout */}
                            <div className="order-content-layout">
                                {/* Left Column - Order Items */}
                                <div className="order-items-column">
                                    <div className="items-table">
                                        <div className="table-header">
                                            <div className="product-column">Product</div>
                                            <div className="price-column">Price</div>
                                        </div>
                                        {orderData && orderData.items && orderData.items.length > 0 ? (
                                            orderData.items.map((item, index) => {
                                                console.log('🎯 Rendering item:', item);
                                                return (
                                                    <div key={item.id || index} className="item-row">
                                                        <div className="product-info">
                                                            <div className="product-icon">
                                                                {item.image ? (
                                                                    <img 
                                                                        src={item.image} 
                                                                        alt={item.name || 'Product'} 
                                                                        className="product-image"
                                                                    />
                                                                ) : (
                                                                    <FaBox />
                                                                )}
                                                            </div>
                                                            <div className="product-details">
                                                                <div className="product-name">{item.name || 'Unknown Product'}</div>
                                                                <div className="product-quantity">Quantity: {item.quantity || 1}</div>
                                                            </div>
                                                        </div>
                                                        <div className="product-price">₹{((item.price || 0) * (item.quantity || 1)).toFixed(2)}</div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="item-row">
                                                <div className="product-info">
                                                    <div className="product-icon">
                                                        <FaBox />
                                                    </div>
                                                    <div className="product-details">
                                                        <div className="product-name">No items found in order</div>
                                                        <div className="product-quantity">Please check your cart or try again</div>
                                                    </div>
                                                </div>
                                                <div className="product-price">₹0.00</div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Right Column - Order Summary */}
                                <div className="order-summary-column">
                                    {/* Order Summary */}
                                    <div className="order-summary-section">
                                        <div className="summary-row">
                                            <span>Subtotal</span>
                                            <span>₹{orderData.subtotal.toFixed(2)}</span>
                                        </div>
                                        <div className="summary-row">
                                            <span>Shipping</span>
                                            <span>{orderData.shipping === 0 ? 'Free' : `₹${orderData.shipping.toFixed(2)}`}</span>
                                        </div>
                                        <div className="summary-row">
                                            <span>Tax</span>
                                            <span>₹{orderData.tax.toFixed(2)}</span>
                                        </div>
                                        {orderData.discount > 0 && (
                                            <div className="summary-row discount-row">
                                                <span>Discount</span>
                                                <span>-₹{orderData.discount.toFixed(2)}</span>
                                            </div>
                                        )}
                                        <div className="summary-row total-row">
                                            <span>Total</span>
                                            <span>₹{orderData.total.toFixed(2)}</span>
                                        </div>
                                    </div>

                                    {/* Shipping & Order Info */}
                                    <div className="shipping-info-section">
                                        <div className="info-row">
                                            <span className="info-label">Shipping to:</span>
                                            <span className="info-value">
                                                {orderData.billingAddress.city}, {orderData.billingAddress.state}, {orderData.billingAddress.zipCode}
                                            </span>
                                        </div>
                                        <div className="info-row">
                                            <span className="info-label">Order date:</span>
                                            <span className="info-value">
                                                {new Date(orderData.createdAt).toLocaleDateString('en-GB')}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Track Order Button */}
                                    <div className="track-order-section">
                                        <Button 
                                            className="track-order-btn"
                                            onClick={() => navigate(`/track-order/${orderData.orderNumber}`)}
                                        >
                                            Track order
                                        </Button>
                                        <div className="track-id">
                                            Track ID: {orderData.orderNumber}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
}

export default OrderSuccess;
