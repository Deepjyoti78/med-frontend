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
        const loadOrderData = async () => {
            try {
                setLoading(true);
                
                // Get order data from localStorage
                const storedOrder = localStorage.getItem('lastOrder');
                if (storedOrder) {
                    const order = JSON.parse(storedOrder);
                    console.log('Order data loaded:', order);
                    
                    // Parse order items
                    let orderItems = [];
                    
                    // Try different possible structures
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
                        orderNumber: order.order_number || order.order?.order_number || `ORD${Date.now()}`,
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
                }
            } catch (error) {
                console.error('Error loading order data:', error);
            } finally {
                setLoading(false);
            }
        };

        loadOrderData();
    }, [userData]);

    const handleTrackOrder = () => {
        if (orderData?.orderNumber) {
            navigate(`/track-order/${orderData.orderNumber}`);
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

    if (!orderData) {
        return (
            <Container className="py-5">
                <Row className="justify-content-center">
                    <Col md={8}>
                        <Card className="text-center">
                            <Card.Body>
                                <h4>No order found</h4>
                                <p>We couldn't find your order details.</p>
                                <Button as={Link} to="/" variant="primary">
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
                    {/* Success Header */}
                    <Card className="text-center mb-4 border-0 shadow-sm">
                        <Card.Body className="py-5">
                            <FaCheckCircle className="text-success mb-3" size={64} />
                            <h2 className="text-success mb-3">Order Placed Successfully!</h2>
                            <div className="alert alert-success d-inline-block">
                                Thank you for your order. We've received your order and will process it shortly.
                            </div>
                        </Card.Body>
                    </Card>

                    <Row>
                        {/* Order Details */}
                        <Col md={8}>
                            <Card className="mb-4">
                                <Card.Header className="bg-light">
                                    <h5 className="mb-0">
                                        <FaReceipt className="me-2" />
                                        Order Details
                                    </h5>
                                </Card.Header>
                                <Card.Body>
                                    <Row className="mb-3">
                                        <Col sm={3}><strong>Order ID:</strong></Col>
                                        <Col sm={9}>{orderData.orderNumber}</Col>
                                    </Row>
                                    <Row className="mb-3">
                                        <Col sm={3}><strong>Status:</strong></Col>
                                        <Col sm={9}>
                                            <Badge bg="success">{orderData.status}</Badge>
                                        </Col>
                                    </Row>
                                    <Row className="mb-3">
                                        <Col sm={3}><strong>Payment Method:</strong></Col>
                                        <Col sm={9}>{orderData.paymentMethod}</Col>
                                    </Row>
                                    <Row className="mb-3">
                                        <Col sm={3}><strong>Order Date:</strong></Col>
                                        <Col sm={9}>
                                            <FaCalendarAlt className="me-2" />
                                            {new Date(orderData.createdAt).toLocaleDateString()}
                                        </Col>
                                    </Row>
                                </Card.Body>
                            </Card>

                            {/* Order Items */}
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

                            {/* Action Buttons */}
                            <div className="d-grid gap-2">
                                <Button 
                                    variant="success" 
                                    size="lg" 
                                    onClick={handleTrackOrder}
                                    className="mb-2"
                                >
                                    <FaTruck className="me-2" />
                                    Track Order
                                </Button>
                                <Button 
                                    variant="outline-primary" 
                                    as={Link} 
                                    to="/"
                                >
                                    <FaHome className="me-2" />
                                    Continue Shopping
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </Col>
            </Row>
        </Container>
    );
}

export default OrderSuccess;