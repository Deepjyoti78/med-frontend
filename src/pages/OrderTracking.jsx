import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import { 
    FaArrowLeft, 
    FaCalendarAlt,
    FaMapMarkerAlt,
    FaUser,
    FaLaptop,
    FaClock,
    FaHeadphones,
    FaTshirt,
    FaBox
} from 'react-icons/fa';
import '../styles/order-tracking-styles.css';

function OrderTracking() {
    const navigate = useNavigate();
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [trackingInfo, setTrackingInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (orderId) {
            loadOrderTracking();
        }
    }, [orderId]);

    const loadOrderTracking = async () => {
        try {
            setLoading(true);
            setError(null);
            
            // Try to get order from localStorage first
            const storedOrder = localStorage.getItem('lastOrder');
            if (storedOrder) {
                const orderData = JSON.parse(storedOrder);
                console.log('🔍 OrderTracking - Raw order data:', orderData);
                console.log('🔍 OrderTracking - Order items:', orderData.items);
                
                if (orderData.order_number === orderId || orderData.orderNumber === orderId) {
                    // Ensure order has proper structure
                    const safeOrder = {
                        orderNumber: orderData.order_number || orderData.orderNumber || orderId,
                        status: orderData.status || 'PLACED',
                        items: Array.isArray(orderData.items) ? orderData.items.map(item => {
                            console.log('🔍 OrderTracking - Processing item:', item);
                            const processedItem = {
                                name: item.name || item.product_name || item.product?.name || 'Unknown Product',
                                price: parseFloat(item.price || item.product?.price || 0),
                                quantity: parseInt(item.quantity || 1)
                            };
                            console.log('🔍 OrderTracking - Processed item:', processedItem);
                            return processedItem;
                        }) : [],
                        total: parseFloat(orderData.total || 0),
                        createdAt: orderData.created_at || new Date().toISOString()
                    };
                    
                    console.log('🔍 OrderTracking - Safe order created:', safeOrder);
                    setOrder(safeOrder);
                    setTrackingInfo({
                        status: safeOrder.status,
                        estimated_delivery: '2024-01-20T10:00:00Z',
                        tracking_number: `TRK${safeOrder.orderNumber}`,
                        current_location: 'Processing Center',
                        delivery_person: {
                            name: 'Delivery Team',
                            phone: '9876543210'
                        }
                    });
                    return;
                }
            }
            
            // If not found in localStorage, create mock tracking data
            setOrder({
                orderNumber: orderId,
                status: 'PLACED',
                items: [],
                total: 0,
                createdAt: new Date().toISOString()
            });
            
            setTrackingInfo({
                status: 'PLACED',
                estimated_delivery: '2024-01-20T10:00:00Z',
                tracking_number: `TRK${orderId}`,
                current_location: 'Processing Center',
                delivery_person: {
                    name: 'Delivery Team',
                    phone: '9876543210'
                }
            });
            
        } catch (err) {
            console.error('Error loading order tracking:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getOrderStatus = (status) => {
        const statusMap = {
            'PLACED': { step: 1, text: 'Order Received', date: 'May 26, 2024' },
            'CONFIRMED': { step: 2, text: 'In Transit', date: 'May 27, 2024' },
            'PROCESSING': { step: 3, text: 'On Sorting Center', date: 'May 29, 2024' },
            'SHIPPED': { step: 4, text: 'On the Way', date: 'May 29, 2024' },
            'OUT_FOR_DELIVERY': { step: 4, text: 'On the Way', date: 'May 29, 2024' },
            'DELIVERED': { step: 5, text: 'Delivered', date: 'June 06, 2024' }
        };
        return statusMap[status] || { step: 1, text: 'Order Received', date: 'May 26, 2024' };
    };

    const getItemIcon = (itemName) => {
        console.log('🔍 OrderTracking - getItemIcon called with:', itemName, 'Type:', typeof itemName);
        
        // Handle undefined, null, or empty itemName
        if (!itemName || typeof itemName !== 'string') {
            console.log('🔍 OrderTracking - getItemIcon: Invalid itemName, returning FaBox');
            return <FaBox />;
        }
        
        const name = itemName.toLowerCase();
        console.log('🔍 OrderTracking - getItemIcon: Processing name:', name);
        
        if (name.includes('laptop') || name.includes('computer')) return <FaLaptop />;
        if (name.includes('watch') || name.includes('clock')) return <FaClock />;
        if (name.includes('headphone') || name.includes('earphone')) return <FaHeadphones />;
        if (name.includes('perfume') || name.includes('fragrance')) return <FaTshirt />;
        if (name.includes('omega') || name.includes('fish')) return <FaTshirt />;
        if (name.includes('aspirin') || name.includes('medicine')) return <FaBox />;
        return <FaBox />;
    };

    if (loading) {
        return (
            <div className="tracking-loading">
                <Spinner animation="border" />
                <p>Loading order tracking...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="tracking-error">
                <Alert variant="danger">
                    <h4>Error Loading Order</h4>
                    <p>{error}</p>
                    <Button onClick={() => navigate('/orders')}>Go to Orders</Button>
                </Alert>
            </div>
        );
    }

    if (!order || !trackingInfo) {
        return (
            <div className="tracking-error">
                <Alert variant="warning">
                    <h4>Order Not Found</h4>
                    <p>We couldn't find the order you're looking for.</p>
                    <Button onClick={() => navigate('/orders')}>Go to Orders</Button>
                </Alert>
            </div>
        );
    }

    // Ensure order has safe structure
    const safeOrder = {
        orderNumber: order.orderNumber || orderId,
        status: order.status || 'PLACED',
        items: Array.isArray(order.items) ? order.items : [],
        total: parseFloat(order.total || 0),
        createdAt: order.createdAt || new Date().toISOString()
    };

    const orderStatus = getOrderStatus(trackingInfo.status);
    const currentStep = orderStatus.step;

    return (
        <div className="modern-tracking-page">
            <Container>
                {/* Header */}
                <div className="tracking-header">
                    <Button 
                        variant="link" 
                        onClick={() => navigate('/orders')}
                        className="back-button"
                    >
                        <FaArrowLeft /> Back to Orders
                    </Button>
                    <h1 className="order-title">Order #{safeOrder.orderNumber}</h1>
                </div>

                {/* Progress Tracking */}
                <div className="progress-section">
                    <div className="progress-steps">
                        {[
                            { step: 1, text: 'Order Received', date: 'May 26, 2024' },
                            { step: 2, text: 'In Transit', date: 'May 27, 2024' },
                            { step: 3, text: 'On Sorting Center', date: 'May 29, 2024' },
                            { step: 4, text: 'On the Way', date: 'May 29, 2024' },
                            { step: 5, text: 'Delivered', date: 'June 06, 2024' }
                        ].map((step, index) => (
                            <div key={step.step} className={`progress-step ${step.step <= currentStep ? 'completed' : ''}`}>
                                <div className="step-circle">
                                    <span>{step.step}</span>
                                </div>
                                <div className="step-content">
                                    <div className="step-text">{step.text}</div>
                                    <div className="step-date">{step.date}</div>
                                </div>
                                {index < 4 && <div className="step-connector"></div>}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Information Cards */}
                <Row className="info-cards">
                    <Col md={4}>
                        <div className="info-card">
                            <div className="card-header">
                                <FaCalendarAlt className="card-icon" />
                                <h3>Order Information</h3>
                            </div>
                            <div className="card-content">
                                <div className="info-item">
                                    <span className="label">PICKUP DATE</span>
                                    <span className="value">26 May, 2024 12:24:10 pm</span>
                                </div>
                                <div className="info-item">
                                    <span className="label">ESTIMATE DROP</span>
                                    <span className="value">8 Days</span>
                                </div>
                                <div className="info-item">
                                    <span className="label">RETURN AVAILABLE TIME</span>
                                    <span className="value">In 7 Days</span>
                                </div>
                            </div>
                        </div>
                    </Col>

                    <Col md={4}>
                        <div className="info-card">
                            <div className="card-header">
                                <FaMapMarkerAlt className="card-icon" />
                                <h3>Locations</h3>
                            </div>
                            <div className="card-content">
                                <div className="location-section">
                                    <div className="location-label">PICKUP LOCATION</div>
                                    <div className="location-details">
                                        <div className="location-name">Jane Smith</div>
                                        <div className="location-address">456 Maple Avenue, Brooklyn, NY 11201</div>
                                        <div className="location-country">United States</div>
                                    </div>
                                </div>
                                <div className="location-section">
                                    <div className="location-label">DROPOFF LOCATION</div>
                                    <div className="location-details">
                                        <div className="location-name">Michael Johnson</div>
                                        <div className="location-address">789 Oak Street, Los Angeles, CA 90001</div>
                                        <div className="location-country">United States</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Col>

                    <Col md={4}>
                        <div className="info-card">
                            <div className="card-header">
                                <FaUser className="card-icon" />
                                <h3>Customer Details</h3>
                            </div>
                            <div className="card-content">
                                <div className="info-item">
                                    <span className="label">FULL NAME</span>
                                    <span className="value">Jane Smith</span>
                                </div>
                                <div className="info-item">
                                    <span className="label">E-MAIL</span>
                                    <span className="value">mail@pagedone.com</span>
                                </div>
                                <div className="info-item">
                                    <span className="label">PHONE NUMBER</span>
                                    <span className="value">+1 369-1212</span>
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>

                {/* Item List */}
                <div className="item-list-section">
                    <h3 className="section-title">Item List</h3>
                    <div className="item-table">
                        <div className="table-header">
                            <div className="col-no">NO</div>
                            <div className="col-item">ITEM NAME</div>
                            <div className="col-price">BASE PRICE</div>
                            <div className="col-qty">QUANTITY</div>
                            <div className="col-total">TOTAL</div>
                        </div>
                        {safeOrder.items && safeOrder.items.length > 0 ? (
                            safeOrder.items.map((item, index) => {
                                console.log('🔍 OrderTracking - Rendering item:', item);
                                
                                // Ensure item has required properties
                                const safeItem = {
                                    name: item.name || 'Unknown Product',
                                    price: parseFloat(item.price || 0),
                                    quantity: parseInt(item.quantity || 1)
                                };
                                
                                console.log('🔍 OrderTracking - Safe item for rendering:', safeItem);
                                
                                return (
                                    <div key={index} className="table-row">
                                        <div className="col-no">{index + 1}</div>
                                        <div className="col-item">
                                            <div className="item-with-icon">
                                                {getItemIcon(safeItem.name)}
                                                <span>{safeItem.name}</span>
                                            </div>
                                        </div>
                                        <div className="col-price">₹{safeItem.price.toFixed(2)}</div>
                                        <div className="col-qty">{safeItem.quantity}</div>
                                        <div className="col-total">₹{(safeItem.price * safeItem.quantity).toFixed(2)}</div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="table-row">
                                <div className="col-no">1</div>
                                <div className="col-item">
                                    <div className="item-with-icon">
                                        <FaLaptop />
                                        <span>Laptop</span>
                                    </div>
                                </div>
                                <div className="col-price">₹80.00</div>
                                <div className="col-qty">1</div>
                                <div className="col-total">₹80.00</div>
                            </div>
                        )}
                        <div className="table-footer">
                            <div className="total-label">ALL TOTAL</div>
                            <div className="total-amount">₹{safeOrder.total.toFixed(2)}</div>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    );
}

export default OrderTracking;
