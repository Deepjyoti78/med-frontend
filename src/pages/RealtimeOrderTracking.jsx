import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { 
    FaArrowLeft, 
    FaMapMarkerAlt, 
    FaUser, 
    FaPhone, 
    FaClock, 
    FaTruck, 
    FaBox, 
    FaCreditCard,
    FaCalendarAlt,
    FaHome
} from 'react-icons/fa';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

function RealtimeOrderTracking() {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { userData } = useUser();
    const [orderData, setOrderData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadOrderData = async () => {
            try {
                setLoading(true);
                
                // Try to get order data from localStorage first
                const storedOrder = localStorage.getItem('lastOrder');
                if (storedOrder) {
                    const order = JSON.parse(storedOrder);
                    
                    // Check if this is the right order
                    if (order.order_number === orderId || order.order?.order_number === orderId) {
                        console.log('Order data loaded from localStorage:', order);
                        
                        // Parse order items
                        let orderItems = [];
                        
                        if (order.items && Array.isArray(order.items)) {
                            orderItems = order.items;
                        } else if (order.order && order.order.items && Array.isArray(order.order.items)) {
                            orderItems = order.order.items;
                        }
                        
                        // If no items found, try to get from cart data as fallback
                        if (orderItems.length === 0) {
                            const cartData = localStorage.getItem('cartItem');
                            if (cartData) {
                                try {
                                    const cartItems = JSON.parse(cartData);
                                    orderItems = cartItems.map(item => ({
                                        id: item.product?.id || item.id,
                                        product_name: item.product?.name || item.name,
                                        quantity: item.quantity || 1,
                                        price: item.product?.price || item.price || 0
                                    }));
                                } catch (e) {
                                    console.error('Error parsing cart data:', e);
                                }
                            }
                        }
                        
                        setOrderData({
                            orderId: order.order_id || order.order?.order_id || order.id,
                            orderNumber: order.order_number || order.order?.order_number || orderId,
                            status: order.status || order.order?.status || 'PLACED',
                            paymentMethod: order.payment_method || order.order?.payment_method || 'COD',
                            subtotal: order.subtotal || order.order?.subtotal || 0,
                            shipping: order.shipping || order.order?.shipping || 0,
                            tax: order.tax || order.order?.tax || 0,
                            discount: order.discount_amount || order.order?.discount_amount || 0,
                            total: order.total || order.order?.total || 0,
                            items: orderItems,
                            shippingAddress: {
                                name: order.shipping_address?.name || userData?.name || 'Your Name',
                                address: order.shipping_address?.address || userData?.address || 'Your Address',
                                city: order.shipping_address?.city || userData?.city || 'Your City',
                                state: order.shipping_address?.state || userData?.state || 'Your State',
                                zipCode: order.shipping_address?.zip_code || userData?.zip_code || '12345'
                            },
                            createdAt: order.created_at || new Date().toISOString()
                        });
                    } else {
                        setError('Order not found');
                    }
                } else {
                    setError('No order data found');
                }
            } catch (error) {
                console.error('Error loading order data:', error);
                setError('Failed to load order data');
            } finally {
                setLoading(false);
            }
        };

        if (orderId) {
            loadOrderData();
        }
    }, [orderId, userData]);

    const getStatusColor = (status) => {
        switch (status?.toUpperCase()) {
            case 'PLACED': return 'primary';
            case 'CONFIRMED': return 'info';
            case 'PROCESSING': return 'warning';
            case 'SHIPPED': return 'success';
            case 'DELIVERED': return 'success';
            case 'CANCELLED': return 'danger';
            default: return 'secondary';
        }
    };

    const getStatusIcon = (status) => {
        switch (status?.toUpperCase()) {
            case 'PLACED': return <FaBox />;
            case 'CONFIRMED': return <FaClock />;
            case 'PROCESSING': return <FaTruck />;
            case 'SHIPPED': return <FaTruck />;
            case 'DELIVERED': return <FaBox />;
            case 'CANCELLED': return <FaBox />;
            default: return <FaBox />;
        }
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading...</span>
                </Spinner>
            </div>
        );
    }

    if (error || !orderData) {
        return (
            <Container className="py-5">
                <Row className="justify-content-center">
                    <Col md={8}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4>Order Not Found</h4>
                                <p>{error || 'We couldn\'t find your order details.'}</p>
                                <Button as={Button} onClick={() => navigate('/')} variant="primary">
                                    <FaHome className="me-2" />
                                    Go Home
                                </Button>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        );
    }

    return (
        <Container className="py-5">
            <Row className="justify-content-center">
                <Col md={10}>
                    {/* Header */}
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <Button 
                            variant="outline-secondary" 
                            onClick={() => navigate(-1)}
                            className="d-flex align-items-center"
                        >
                            <FaArrowLeft className="me-2" />
                            Back
                        </Button>
                        <h2 className="mb-0">Track Your Order</h2>
                        <div></div>
                    </div>

                    {/* Order Status */}
                    <Card className="mb-4">
                        <Card.Header className="bg-light">
                            <h5 className="mb-0">
                                {getStatusIcon(orderData.status)} Order Status
                            </h5>
                        </Card.Header>
                        <Card.Body>
                            <div className="d-flex justify-content-between align-items-center">
                                <div>
                                    <h4 className="mb-1">Order #{orderData.orderNumber}</h4>
                                    <p className="text-muted mb-0">
                                        <FaCalendarAlt className="me-2" />
                                        Placed on {new Date(orderData.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <Badge bg={getStatusColor(orderData.status)} className="fs-6">
                                    {orderData.status}
                                </Badge>
                            </div>
                        </Card.Body>
                    </Card>

                    <Row>
                        {/* Order Items */}
                        <Col md={8}>
                            <Card className="mb-4">
                                <Card.Header className="bg-light">
                                    <h5 className="mb-0">
                                        <FaBox className="me-2" />
                                        Order Items ({orderData.items.length})
                                    </h5>
                                </Card.Header>
                                <Card.Body>
                                    {orderData.items.map((item, index) => (
                                        <div key={item.id || index} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                                            <div>
                                                <h6 className="mb-1">{item.product_name || item.name || 'Product'}</h6>
                                                <small className="text-muted">Quantity: {item.quantity}</small>
                                            </div>
                                            <div className="text-end">
                                                <strong>₹{(item.price * item.quantity).toFixed(2)}</strong>
                                            </div>
                                        </div>
                                    ))}
                                </Card.Body>
                            </Card>
                        </Col>

                        {/* Order Summary */}
                        <Col md={4}>
                            <Card className="mb-4">
                                <Card.Header className="bg-light">
                                    <h5 className="mb-0">
                                        <FaCreditCard className="me-2" />
                                        Order Summary
                                    </h5>
                                </Card.Header>
                                <Card.Body>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>Subtotal:</span>
                                        <span>₹{orderData.subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>Shipping:</span>
                                        <span>₹{orderData.shipping.toFixed(2)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span>Tax:</span>
                                        <span>₹{orderData.tax.toFixed(2)}</span>
                                    </div>
                                    {orderData.discount > 0 && (
                                        <div className="d-flex justify-content-between mb-2 text-success">
                                            <span>Discount:</span>
                                            <span>-₹{orderData.discount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <hr />
                                    <div className="d-flex justify-content-between mb-3">
                                        <strong>Total:</strong>
                                        <strong>₹{orderData.total.toFixed(2)}</strong>
                                    </div>
                                </Card.Body>
                            </Card>

                            {/* Shipping Address */}
                            <Card className="mb-4">
                                <Card.Header className="bg-light">
                                    <h5 className="mb-0">
                                        <FaMapMarkerAlt className="me-2" />
                                        Shipping Address
                                    </h5>
                                </Card.Header>
                                <Card.Body>
                                    <p className="mb-1">{orderData.shippingAddress.name}</p>
                                    <p className="mb-1">{orderData.shippingAddress.address}</p>
                                    <p className="mb-0">
                                        {orderData.shippingAddress.city}, {orderData.shippingAddress.state} {orderData.shippingAddress.zipCode}
                                    </p>
                                </Card.Body>
                            </Card>

                            {/* Contact Info */}
                            <Card>
                                <Card.Header className="bg-light">
                                    <h5 className="mb-0">
                                        <FaPhone className="me-2" />
                                        Need Help?
                                    </h5>
                                </Card.Header>
                                <Card.Body>
                                    <p className="mb-2">
                                        <FaPhone className="me-2" />
                                        +1 (555) 123-4567
                                    </p>
                                    <p className="mb-0">
                                        <FaEnvelope className="me-2" />
                                        support@medicare.com
                                    </p>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Col>
            </Row>
        </Container>
    );
}

export default RealtimeOrderTracking;