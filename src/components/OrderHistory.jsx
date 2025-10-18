import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge, Modal, Table } from 'react-bootstrap';
import { 
  FaEye, 
  FaTruck, 
  FaTimes, 
  FaRedo, 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaCreditCard,
  FaPhone,
  FaUser,
  FaBox,
  FaCheckCircle,
  FaExclamationTriangle
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import orderService from '../context/OrderService';

const OrderHistory = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await orderService.getOrders();
      setOrders(data.results || data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewOrder = async (orderId) => {
    try {
      const orderDetails = await orderService.getOrderDetails(orderId);
      setSelectedOrder(orderDetails);
      setShowOrderModal(true);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTrackOrder = (orderId) => {
    navigate(`/track-order/${orderId}`);
  };

  const handleCancelOrder = (order) => {
    setCancellingOrder(order);
    setShowCancelModal(true);
  };

  const confirmCancelOrder = async () => {
    if (!cancellingOrder) return;

    try {
      await orderService.cancelOrder(cancellingOrder.id);
      setOrders(prev => 
        prev.map(order => 
          order.id === cancellingOrder.id 
            ? { ...order, status: 'CANCELLED' }
            : order
        )
      );
      setShowCancelModal(false);
      setCancellingOrder(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReorder = async (orderId) => {
    try {
      const result = await orderService.reorder(orderId);
      if (result.success) {
        navigate('/cart');
      }
    } catch (err) {
      setError(err.message);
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

  const canCancelOrder = (order) => {
    return ['PENDING', 'PLACED'].includes(order.status);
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

  const renderOrderCard = (order) => (
    <Card key={order.id} className="mb-3">
      <Card.Body>
        <Row className="align-items-center">
          <Col md={3}>
            <div>
              <h6 className="mb-1">Order #{order.id}</h6>
              <small className="text-muted">
                <FaCalendarAlt className="me-1" />
                {formatDate(order.created_at)}
              </small>
            </div>
          </Col>
          
          <Col md={2}>
            <Badge 
              bg="custom" 
              style={{ 
                backgroundColor: getStatusColor(order.status),
                color: 'white'
              }}
            >
              {getStatusLabel(order.status)}
            </Badge>
          </Col>
          
          <Col md={2}>
            <div>
              <strong>₹{order.total_amount}</strong>
              <br />
              <small className="text-muted">{order.items?.length || 0} items</small>
            </div>
          </Col>
          
          <Col md={3}>
            <div>
              <small className="text-muted">
                <FaMapMarkerAlt className="me-1" />
                {order.shipping_address?.city}, {order.shipping_address?.state}
              </small>
              <br />
              <small className="text-muted">
                <FaCreditCard className="me-1" />
                {order.payment_method}
              </small>
            </div>
          </Col>
          
          <Col md={2}>
            <div className="d-flex flex-column gap-1">
              <Button 
                variant="outline-primary" 
                size="sm"
                onClick={() => handleViewOrder(order.id)}
              >
                <FaEye className="me-1" />
                View
              </Button>
              
              {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
                <Button 
                  variant="outline-info" 
                  size="sm"
                  onClick={() => handleTrackOrder(order.id)}
                >
                  <FaTruck className="me-1" />
                  Track
                </Button>
              )}
              
              {canCancelOrder(order) && (
                <Button 
                  variant="outline-danger" 
                  size="sm"
                  onClick={() => handleCancelOrder(order)}
                >
                  <FaTimes className="me-1" />
                  Cancel
                </Button>
              )}
              
              <Button 
                variant="outline-success" 
                size="sm"
                onClick={() => handleReorder(order.id)}
              >
                <FaRedo className="me-1" />
                Reorder
              </Button>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  const renderOrderDetailsModal = () => (
    <Modal show={showOrderModal} onHide={() => setShowOrderModal(false)} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Order Details #{selectedOrder?.id}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {selectedOrder && (
          <div>
            {/* Order Status Timeline */}
            <div className="mb-4">
              <h6>Order Status</h6>
              <div className="d-flex align-items-center">
                <Badge 
                  bg="custom" 
                  style={{ 
                    backgroundColor: getStatusColor(selectedOrder.status),
                    color: 'white'
                  }}
                  className="me-3"
                >
                  {getStatusLabel(selectedOrder.status)}
                </Badge>
                <small className="text-muted">
                  Last updated: {formatDate(selectedOrder.updated_at)}
                </small>
              </div>
            </div>

            {/* Order Items */}
            <div className="mb-4">
              <h6>Order Items</h6>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Quantity</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items?.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <div className="d-flex align-items-center">
                          <img 
                            src={item.image || '/Img/productitem.png'} 
                            alt={item.name}
                            style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                            className="me-2 rounded"
                          />
                          <div>
                            <div className="fw-bold">{item.name}</div>
                            <small className="text-muted">{item.category}</small>
                          </div>
                        </div>
                      </td>
                      <td>{item.quantity}</td>
                      <td>₹{item.price}</td>
                      <td>₹{item.price * item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            {/* Shipping Address */}
            <div className="mb-4">
              <h6>Shipping Address</h6>
              <div className="bg-light p-3 rounded">
                {selectedOrder.shipping_address && (
                  <div>
                    <p className="mb-1"><strong>{selectedOrder.shipping_address.name}</strong></p>
                    <p className="mb-1">{selectedOrder.shipping_address.address}</p>
                    <p className="mb-1">
                      {selectedOrder.shipping_address.city}, {selectedOrder.shipping_address.state} - {selectedOrder.shipping_address.pincode}
                    </p>
                    <p className="mb-0">
                      <FaPhone className="me-1" />
                      {selectedOrder.shipping_address.phone}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Information */}
            <div className="mb-4">
              <h6>Payment Information</h6>
              <div className="bg-light p-3 rounded">
                <div className="row">
                  <div className="col-md-6">
                    <p className="mb-1"><strong>Payment Method:</strong> {selectedOrder.payment_method}</p>
                    <p className="mb-1"><strong>Payment Status:</strong> {selectedOrder.payment_status || 'Pending'}</p>
                  </div>
                  <div className="col-md-6">
                    <p className="mb-1"><strong>Subtotal:</strong> ₹{selectedOrder.subtotal}</p>
                    <p className="mb-1"><strong>Tax:</strong> ₹{selectedOrder.tax}</p>
                    <p className="mb-0"><strong>Total:</strong> ₹{selectedOrder.total_amount}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Information */}
            {selectedOrder.delivery_person && (
              <div className="mb-4">
                <h6>Delivery Information</h6>
                <div className="bg-light p-3 rounded">
                  <p className="mb-1">
                    <FaUser className="me-2" />
                    <strong>Delivery Person:</strong> {selectedOrder.delivery_person.name}
                  </p>
                  <p className="mb-1">
                    <FaPhone className="me-2" />
                    <strong>Contact:</strong> {selectedOrder.delivery_person.phone}
                  </p>
                  {selectedOrder.estimated_delivery && (
                    <p className="mb-0">
                      <FaCalendarAlt className="me-2" />
                      <strong>Estimated Delivery:</strong> {formatDate(selectedOrder.estimated_delivery)}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={() => setShowOrderModal(false)}>
          Close
        </Button>
        {selectedOrder && canCancelOrder(selectedOrder) && (
          <Button 
            variant="danger" 
            onClick={() => {
              setShowOrderModal(false);
              handleCancelOrder(selectedOrder);
            }}
          >
            <FaTimes className="me-2" />
            Cancel Order
          </Button>
        )}
        <Button 
          variant="primary" 
          onClick={() => {
            setShowOrderModal(false);
            if (selectedOrder) {
              handleTrackOrder(selectedOrder.id);
            }
          }}
        >
          <FaTruck className="me-2" />
          Track Order
        </Button>
      </Modal.Footer>
    </Modal>
  );

  const renderCancelModal = () => (
    <Modal show={showCancelModal} onHide={() => setShowCancelModal(false)} centered>
      <Modal.Header closeButton>
        <Modal.Title>Cancel Order</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>Are you sure you want to cancel this order?</p>
        {cancellingOrder && (
          <div className="bg-light p-3 rounded">
            <p className="mb-1"><strong>Order #{cancellingOrder.id}</strong></p>
            <p className="mb-1">Amount: ₹{cancellingOrder.total_amount}</p>
            <p className="mb-0">Status: {getStatusLabel(cancellingOrder.status)}</p>
          </div>
        )}
        <Alert variant="warning" className="mt-3">
          <FaExclamationTriangle className="me-2" />
          This action cannot be undone. Any payment made will be refunded according to our refund policy.
        </Alert>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={() => setShowCancelModal(false)}>
          Keep Order
        </Button>
        <Button variant="danger" onClick={confirmCancelOrder}>
          <FaTimes className="me-2" />
          Cancel Order
        </Button>
      </Modal.Footer>
    </Modal>
  );

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading your orders...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Order History</h2>
        <Button variant="outline-primary" onClick={loadOrders}>
          <FaRedo className="me-2" />
          Refresh
        </Button>
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      {orders.length === 0 ? (
        <Card className="text-center py-5">
          <Card.Body>
            <FaBox size={48} className="text-muted mb-3" />
            <h5>No orders found</h5>
            <p className="text-muted">You haven't placed any orders yet.</p>
            <Button variant="primary" onClick={() => navigate('/')}>
              Start Shopping
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <div>
          {orders.map(renderOrderCard)}
        </div>
      )}

      {renderOrderDetailsModal()}
      {renderCancelModal()}
    </Container>
  );
};

export default OrderHistory;
