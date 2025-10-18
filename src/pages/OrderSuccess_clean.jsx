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
                        
                        // Try to get from cart data
                        const cartData = localStorage.getItem('cartItem') || localStorage.getItem('localCart');
                        if (cartData) {
                            try {
                                const cartItems = JSON.parse(cartData);
                                if (cartItems && cartItems.length > 0) {
                                    orderItems = cartItems.map(item => ({
                                        id: item.product?.id || item.id || 'cart-item-' + Math.random(),
                                        name: item.product?.name || item.name || 'Unknown Product',
                                        quantity: item.quantity || 1,
                                        price: parseFloat(item.product?.price || item.price || 0),
                                        image: item.product?.image || item.image || null
                                    }));
                                    console.log('✅ Using cart data as fallback for order items:', orderItems);
                                }
                            } catch (cartError) {
                                console.error('❌ Error parsing cart data:', cartError);
                            }
                        }
                        
                        // If still no items, create a minimal fallback with actual order data
                        if (orderItems.length === 0) {
                            console.warn('⚠️ No items found anywhere, creating minimal fallback...');
                            
                            const fallbackSubtotal = parseFloat(order.subtotal || order.order?.subtotal || 0);
                            const fallbackTotal = parseFloat(order.total || order.order?.total || 0);
                            
                            if (fallbackSubtotal > 0 || fallbackTotal > 0) {
                                orderItems = [{
                                    id: 'fallback',
                                    name: 'Order Items',
                                    quantity: 1,
                                    price: fallbackSubtotal || fallbackTotal,
                                    image: null
                                }];
                                console.log('✅ Created fallback with order totals:', orderItems);
                            } else {
                                orderItems = [{
                                    id: 'fallback',
                                    name: 'Order Items',
                                    quantity: 1,
                                    price: 0,
                                    image: null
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
                    
                    // Calculate totals if not provided
                    const calculatedSubtotal = orderSubtotal || orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                    const calculatedShipping = orderShipping || (calculatedSubtotal > 500 ? 0 : 50);
                    const calculatedTax = orderTax || (calculatedSubtotal * 0.18);
                    const calculatedDiscount = orderDiscount || 0;
                    const calculatedTotal = orderTotal || (calculatedSubtotal + calculatedShipping + calculatedTax - calculatedDiscount);
                    
                    // Enhance order items with images if needed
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
