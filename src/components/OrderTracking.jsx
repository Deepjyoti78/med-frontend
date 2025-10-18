import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge, Modal } from 'react-bootstrap';
import { 
  FaTruck, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaUser, 
  FaCalendarAlt, 
  FaBox,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
  FaShare,
  FaPrint,
  FaArrowLeft
} from 'react-icons/fa';
import { useParams, useNavigate } from 'react-router-dom';
import orderService from '../context/OrderService';

const OrderTracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    if (orderId) {
      loadOrderDetails();
    }
  }, [orderId]);

  const loadOrderDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const orderData = await orderService.getOrderDetails(orderId);
      setOrder(orderData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = orderService.getStatusColors();
    return colors[status] || '#6c757d';
  };

  const getStatusLabel = (status) => {
    const labels = orderService.getStatusLabels();
    return labels[status] || status;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING':
        return <FaClock className="text-warning" />;
      case 'PLACED':
        return <FaBox className="text-info" />;
      case 'PAID':
        return <FaCheckCircle className="text-success" />;
      case 'SHIPPED':
        return <FaTruck className="text-primary" />;
      case 'DELIVERED':
        return <FaCheckCircle className="text-success" />;
      case 'CANCELLED':
      case 'FAILED':
        return <FaExclamationTriangle className="text-danger" />;
      default:
        return <FaClock className="text-muted" />;
    }
  };

  const getStatusDescription = (status) => {
    const descriptions = {
      PENDING: 'Your order is being processed and will be confirmed shortly.',
      PLACED: 'Your order has been confirmed and is being prepared for shipment.',
      PAID: 'Payment has been received and your order is being processed.',
      SHIPPED: 'Your order has been dispatched and is on its way to you.',
      DELIVERED: 'Your order has been successfully delivered.',
      CANCELLED: 'Your order has been cancelled.',
      FAILED: 'There was an issue processing your order.'
    };
    return descriptions[status] || 'Order status unknown.';
  };

  const getEstimatedDelivery = (order) => {
    if (order.estimated_delivery) {
      return new Date(order.estimated_delivery).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
    return 'To be updated';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCallDeliveryPerson = (phone) => {
    window.open(`tel:${phone}`);
  };

  const handleShareOrder = () => {
    if (navigator.share) {
      navigator.share({
        title: `Order #${order.id} - MediCare`,
        text: `Track your order #${order.id} on MediCare`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Order link copied to clipboard!');
    }
  };

  const handlePrintOrder = () => {
    window.print();
  };

  const renderStatusTimeline = () => {
    const statuses = ['PENDING', 'PLACED', 'PAID', 'SHIPPED', 'DELIVERED'];
    const currentStatusIndex = statuses.indexOf(order.status);
    
    return (
      <Card className="mb-4">
        <Card.Header>
          <h6 className="mb-0">Order Status Timeline</h6>
        </Card.Header>
        <Card.Body>
          <div className="timeline">
            {statuses.map((status, index) => {
              const isCompleted = index <= currentStatusIndex;
              const isCurrent = index === currentStatusIndex;
              const isCancelled = order.status === 'CANCELLED' || order.status === 'FAILED';
              
              return (
                <div key={status} className="timeline-item d-flex align-items-center mb-3">
                  <div className={`timeline-marker ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                    {isCompleted ? (
                      <FaCheckCircle className="text-white" />
                    ) : (
                      getStatusIcon(status)
                    )}
                  </div>
                  <div className="timeline-content ms-3">
                    <div className="d-flex align-items-center">
                      <h6 className={`mb-1 ${isCurrent ? 'text-primary' : isCompleted ? 'text-success' : 'text-muted'}`}>
                        {getStatusLabel(status)}
                      </h6>
                      {isCurrent && (
                        <Badge bg="primary" className="ms-2">Current</Badge>
                      )}
                    </div>
                    <p className="text-muted small mb-0">
                      {getStatusDescription(status)}
                    </p>
                    {isCurrent && order.updated_at && (
                      <small className="text-muted">
                        Updated: {formatDate(order.updated_at)}
                      </small>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card.Body>
      </Card>
    );
  };

  const renderOrderInfo = () => (
    <Card className="mb-4">
      <Card.Header>
        <h6 className="mb-0">Order Information</h6>
      </Card.Header>
      <Card.Body>
        <Row>
          <Col md={6}>
            <div className="mb-3">
              <strong>Order Number:</strong>
              <p className="text-muted">#{order.id}</p>
            </div>
            <div className="mb-3">
              <strong>Order Date:</strong>
              <p className="text-muted">{formatDate(order.created_at)}</p>
            </div>
            <div className="mb-3">
              <strong>Total Amount:</strong>
              <p className="text-muted h5 text-primary">₹{order.total_amount}</p>
            </div>
          </Col>
          <Col md={6}>
            <div className="mb-3">
              <strong>Payment Method:</strong>
              <p className="text-muted">{order.payment_method}</p>
            </div>
            <div className="mb-3">
              <strong>Estimated Delivery:</strong>
              <p className="text-muted">{getEstimatedDelivery(order)}</p>
            </div>
            <div className="mb-3">
              <strong>Items:</strong>
              <p className="text-muted">{order.items?.length || 0} items</p>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  const renderDeliveryInfo = () => {
    if (!order.delivery_person) return null;

    return (
      <Card className="mb-4">
        <Card.Header>
          <h6 className="mb-0">Delivery Information</h6>
        </Card.Header>
        <Card.Body>
          <div className="d-flex align-items-center mb-3">
            <div className="bg-primary rounded-circle p-3 me-3">
              <FaUser className="text-white" />
            </div>
            <div>
              <h6 className="mb-1">{order.delivery_person.name}</h6>
              <p className="text-muted small mb-0">Delivery Person</p>
            </div>
          </div>
          
          <div className="d-flex align-items-center mb-3">
            <FaPhone className="text-primary me-3" />
            <div>
              <p className="mb-1">{order.delivery_person.phone}</p>
              <Button 
                variant="outline-primary" 
                size="sm"
                onClick={() => handleCallDeliveryPerson(order.delivery_person.phone)}
              >
                <FaPhone className="me-1" />
                Call Now
              </Button>
            </div>
          </div>

          {order.tracking_number && (
            <div className="d-flex align-items-center">
              <FaTruck className="text-primary me-3" />
              <div>
                <p className="mb-1">Tracking Number: {order.tracking_number}</p>
                <small className="text-muted">Use this number to track your package</small>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>
    );
  };

  const renderShippingAddress = () => (
    <Card className="mb-4">
      <Card.Header>
        <h6 className="mb-0">Shipping Address</h6>
      </Card.Header>
      <Card.Body>
        {order.shipping_address && (
          <div>
            <p className="mb-1"><strong>{order.shipping_address.name}</strong></p>
            <p className="mb-1">{order.shipping_address.address}</p>
            <p className="mb-1">
              {order.shipping_address.city}, {order.shipping_address.state} - {order.shipping_address.pincode}
            </p>
            <p className="mb-0">
              <FaPhone className="me-1" />
              {order.shipping_address.phone}
            </p>
          </div>
        )}
      </Card.Body>
    </Card>
  );

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading order details...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <FaExclamationTriangle className="me-2" />
          {error}
        </Alert>
        <Button variant="primary" onClick={() => navigate('/orders')}>
          <FaArrowLeft className="me-2" />
          Back to Orders
        </Button>
      </Container>
    );
  }

  if (!order) {
    return (
      <Container className="py-5 text-center">
        <FaBox size={48} className="text-muted mb-3" />
        <h5>Order not found</h5>
        <p className="text-muted">The order you're looking for doesn't exist.</p>
        <Button variant="primary" onClick={() => navigate('/orders')}>
          <FaArrowLeft className="me-2" />
          Back to Orders
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Track Order #{order.id}</h2>
          <p className="text-muted">Monitor your order status in real-time</p>
        </div>
        <div className="d-flex gap-2">
          <Button variant="outline-primary" onClick={handleShareOrder}>
            <FaShare className="me-2" />
            Share
          </Button>
          <Button variant="outline-secondary" onClick={handlePrintOrder}>
            <FaPrint className="me-2" />
            Print
          </Button>
        </div>
      </div>

      <Row>
        <Col lg={8}>
          {renderStatusTimeline()}
          {renderOrderInfo()}
          {renderDeliveryInfo()}
        </Col>
        
        <Col lg={4}>
          {renderShippingAddress()}
          
          <Card>
            <Card.Header>
              <h6 className="mb-0">Need Help?</h6>
            </Card.Header>
            <Card.Body>
              <p className="small text-muted mb-3">
                If you have any questions about your order, our support team is here to help.
              </p>
              <Button variant="outline-primary" size="sm" className="w-100 mb-2">
                <FaPhone className="me-2" />
                Contact Support
              </Button>
              <Button variant="outline-secondary" size="sm" className="w-100">
                <FaBox className="me-2" />
                Order Details
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <style jsx>{`
        .timeline {
          position: relative;
        }
        
        .timeline-item {
          position: relative;
        }
        
        .timeline-marker {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #e9ecef;
          border: 3px solid #e9ecef;
          flex-shrink: 0;
        }
        
        .timeline-marker.completed {
          background: #28a745;
          border-color: #28a745;
        }
        
        .timeline-marker.current {
          background: #007bff;
          border-color: #007bff;
        }
        
        .timeline-content {
          flex: 1;
        }
        
        @media print {
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </Container>
  );
};

export default OrderTracking;
