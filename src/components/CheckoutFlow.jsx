import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, ProgressBar, Badge } from 'react-bootstrap';
import { 
  FaShoppingCart, 
  FaMapMarkerAlt, 
  FaCreditCard, 
  FaCheckCircle,
  FaPlus,
  FaMinus,
  FaTrash,
  FaArrowLeft,
  FaArrowRight,
  FaPaypal,
  FaMoneyBillWave
} from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { Cartcontext } from '../context/Cartcontext';
import { useUser } from '../context/UserContext';
import AddressManagement from './AddressManagement';
import AddressForm from './AddressForm';
import orderService from '../context/OrderService';

const CheckoutFlow = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateQuantity, clearCart } = useContext(Cartcontext);
  const { userData } = useUser();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderData, setOrderData] = useState(null);

  const steps = [
    { number: 1, title: 'Cart Review', icon: FaShoppingCart },
    { number: 2, title: 'Address', icon: FaMapMarkerAlt },
    { number: 3, title: 'Payment', icon: FaCreditCard },
    { number: 4, title: 'Confirmation', icon: FaCheckCircle }
  ];

  useEffect(() => {
    if (cartItems.length === 0 && currentStep === 1) {
      navigate('/cart');
    }
  }, [cartItems, currentStep, navigate]);

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.18; // 18% GST
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax() - couponDiscount;
  };

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId);
    } else {
      updateQuantity(itemId, newQuantity);
    }
  };

  const handleAddressSelect = (address) => {
    setSelectedAddress(address);
    setCurrentStep(3);
  };

  const handleAddNewAddress = () => {
    setShowAddressForm(true);
  };

  const handleAddressFormSave = (savedAddress) => {
    setSelectedAddress(savedAddress);
    setShowAddressForm(false);
    setCurrentStep(3);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    
    try {
      setLoading(true);
      const result = await orderService.applyCoupon(couponCode, calculateSubtotal());
      setCouponDiscount(result.discount_amount || 0);
      setError(null);
    } catch (err) {
      setError(err.message);
      setCouponDiscount(0);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress || !paymentMethod) {
      setError('Please select address and payment method');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const orderData = {
        address_id: selectedAddress.id,
        payment_method: paymentMethod,
        coupon_code: couponCode || null
      };

      const result = await orderService.createOrder(orderData);
      
      if (result.success) {
        setOrderData(result);
        setOrderSuccess(true);
        // Don't clear cart immediately - let user see their order first
        // clearCart();
        setCurrentStep(4);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="mb-4">
      <ProgressBar 
        now={(currentStep / steps.length) * 100} 
        className="mb-3"
        style={{ height: '8px' }}
      />
      <Row>
        {steps.map((step) => {
          const Icon = step.icon;
          const isActive = currentStep === step.number;
          const isCompleted = currentStep > step.number;
          
          return (
            <Col key={step.number} className="text-center">
              <div 
                className={`d-flex flex-column align-items-center ${
                  isActive ? 'text-primary' : isCompleted ? 'text-success' : 'text-muted'
                }`}
              >
                <div 
                  className={`rounded-circle d-flex align-items-center justify-content-center mb-2 ${
                    isActive ? 'bg-primary text-white' : 
                    isCompleted ? 'bg-success text-white' : 'bg-light text-muted'
                  }`}
                  style={{ width: '40px', height: '40px' }}
                >
                  {isCompleted ? <FaCheckCircle /> : <Icon />}
                </div>
                <small className="fw-bold">{step.title}</small>
              </div>
            </Col>
          );
        })}
      </Row>
    </div>
  );

  const renderCartReview = () => (
    <Card>
      <Card.Header>
        <h5 className="mb-0">
          <FaShoppingCart className="me-2" />
          Cart Review ({cartItems.length} items)
        </h5>
      </Card.Header>
      <Card.Body>
        {cartItems.map((item) => (
          <Row key={item.id} className="align-items-center mb-3 pb-3 border-bottom">
            <Col md={2}>
              <img 
                src={item.image || '/Img/productitem.png'} 
                alt={item.name}
                className="img-fluid rounded"
                style={{ maxHeight: '80px', objectFit: 'cover' }}
              />
            </Col>
            <Col md={4}>
              <h6 className="mb-1">{item.name}</h6>
              <small className="text-muted">{item.category}</small>
            </Col>
            <Col md={2}>
              <div className="d-flex align-items-center">
                <Button 
                  variant="outline-secondary" 
                  size="sm"
                  onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                >
                  <FaMinus />
                </Button>
                <span className="mx-2">{item.quantity}</span>
                <Button 
                  variant="outline-secondary" 
                  size="sm"
                  onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                >
                  <FaPlus />
                </Button>
              </div>
            </Col>
            <Col md={2}>
              <span className="fw-bold">₹{item.price * item.quantity}</span>
            </Col>
            <Col md={2}>
              <Button 
                variant="outline-danger" 
                size="sm"
                onClick={() => removeFromCart(item.id)}
              >
                <FaTrash />
              </Button>
            </Col>
          </Row>
        ))}
        
        <div className="mt-4">
          <Row>
            <Col md={6}>
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal:</span>
                <span>₹{calculateSubtotal().toFixed(2)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Tax (18% GST):</span>
                <span>₹{calculateTax().toFixed(2)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="d-flex justify-content-between mb-2 text-success">
                  <span>Coupon Discount:</span>
                  <span>-₹{couponDiscount.toFixed(2)}</span>
                </div>
              )}
              <hr />
              <div className="d-flex justify-content-between fw-bold">
                <span>Total:</span>
                <span>₹{calculateTotal().toFixed(2)}</span>
              </div>
            </Col>
            <Col md={6}>
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                />
                <Button 
                  variant="outline-primary" 
                  onClick={handleApplyCoupon}
                  disabled={loading || !couponCode.trim()}
                >
                  Apply
                </Button>
              </div>
            </Col>
          </Row>
        </div>
      </Card.Body>
    </Card>
  );

  const renderAddressSelection = () => (
    <Card>
      <Card.Header>
        <h5 className="mb-0">
          <FaMapMarkerAlt className="me-2" />
          Select Delivery Address
        </h5>
      </Card.Header>
      <Card.Body>
        <AddressManagement
          onAddressSelect={handleAddressSelect}
          selectionMode={true}
          selectedAddressId={selectedAddress?.id}
        />
        <div className="text-center mt-3">
          <Button 
            variant="outline-primary" 
            onClick={handleAddNewAddress}
            className="d-flex align-items-center mx-auto"
          >
            <FaPlus className="me-2" />
            Add New Address
          </Button>
        </div>
      </Card.Body>
    </Card>
  );

  const renderPaymentMethod = () => (
    <Card>
      <Card.Header>
        <h5 className="mb-0">
          <FaCreditCard className="me-2" />
          Payment Method
        </h5>
      </Card.Header>
      <Card.Body>
        <Row>
          <Col md={6}>
            <Card 
              className={`mb-3 ${paymentMethod === 'COD' ? 'border-primary' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setPaymentMethod('COD')}
            >
              <Card.Body className="text-center">
                <FaMoneyBillWave size={48} className="text-success mb-3" />
                <h6>Cash on Delivery</h6>
                <p className="text-muted small">Pay when your order is delivered</p>
                {paymentMethod === 'COD' && (
                  <Badge bg="primary">Selected</Badge>
                )}
              </Card.Body>
            </Card>
          </Col>
          <Col md={6}>
            <Card 
              className={`mb-3 ${paymentMethod === 'RAZORPAY' ? 'border-primary' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => setPaymentMethod('RAZORPAY')}
            >
              <Card.Body className="text-center">
                <FaPaypal size={48} className="text-primary mb-3" />
                <h6>Online Payment</h6>
                <p className="text-muted small">Pay securely with Razorpay</p>
                {paymentMethod === 'RAZORPAY' && (
                  <Badge bg="primary">Selected</Badge>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  const renderOrderConfirmation = () => (
    <Card>
      <Card.Header>
        <h5 className="mb-0">
          <FaCheckCircle className="me-2" />
          Order Confirmation
        </h5>
      </Card.Header>
      <Card.Body>
        {orderSuccess ? (
          <div className="text-center">
            <FaCheckCircle size={64} className="text-success mb-3" />
            <h4 className="text-success">Order Placed Successfully!</h4>
            <p className="text-muted">Your order has been confirmed and will be processed soon.</p>
            {orderData && (
              <div className="bg-light p-3 rounded mb-3">
                <p><strong>Order ID:</strong> #{orderData.order_id}</p>
                <p><strong>Amount:</strong> ₹{orderData.amount}</p>
                <p><strong>Payment Method:</strong> {orderData.payment_type}</p>
              </div>
            )}
            <Button 
              variant="primary" 
              onClick={() => navigate('/orders')}
              className="me-2"
            >
              View Orders
            </Button>
            <Button 
              variant="outline-primary" 
              onClick={() => navigate('/')}
            >
              Continue Shopping
            </Button>
          </div>
        ) : (
          <div>
            <h6>Order Summary</h6>
            <div className="mb-3">
              <strong>Delivery Address:</strong>
              <div className="bg-light p-3 rounded mt-2">
                {selectedAddress && (
                  <div>
                    <p className="mb-1"><strong>{selectedAddress.name}</strong></p>
                    <p className="mb-1">{selectedAddress.address}</p>
                    <p className="mb-1">{selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}</p>
                    <p className="mb-0">{selectedAddress.phone}</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="mb-3">
              <strong>Payment Method:</strong>
              <p className="mt-1">
                {paymentMethod === 'COD' ? (
                  <><FaMoneyBillWave className="me-2" />Cash on Delivery</>
                ) : (
                  <><FaPaypal className="me-2" />Online Payment</>
                )}
              </p>
            </div>

            <div className="mb-3">
              <strong>Total Amount:</strong>
              <p className="mt-1 h5 text-primary">₹{calculateTotal().toFixed(2)}</p>
            </div>

            <Button 
              variant="success" 
              size="lg" 
              onClick={handlePlaceOrder}
              disabled={loading}
              className="w-100"
            >
              {loading ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Placing Order...
                </>
              ) : (
                'Place Order'
              )}
            </Button>
          </div>
        )}
      </Card.Body>
    </Card>
  );

  if (cartItems.length === 0 && !orderSuccess) {
    return (
      <Container className="py-5 text-center">
        <h4>Your cart is empty</h4>
        <p className="text-muted">Add some items to your cart to proceed with checkout.</p>
        <Button variant="primary" onClick={() => navigate('/')}>
          Continue Shopping
        </Button>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <h2 className="mb-4">Checkout</h2>
      
      {renderStepIndicator()}

      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      {currentStep === 1 && renderCartReview()}
      {currentStep === 2 && renderAddressSelection()}
      {currentStep === 3 && renderPaymentMethod()}
      {currentStep === 4 && renderOrderConfirmation()}

      {currentStep < 4 && !orderSuccess && (
        <div className="d-flex justify-content-between mt-4">
          <Button 
            variant="outline-secondary" 
            onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
            disabled={currentStep === 1}
          >
            <FaArrowLeft className="me-2" />
            Previous
          </Button>
          
          {currentStep === 1 && (
            <Button 
              variant="primary" 
              onClick={() => setCurrentStep(2)}
            >
              Next
              <FaArrowRight className="ms-2" />
            </Button>
          )}
          
          {currentStep === 2 && selectedAddress && (
            <Button 
              variant="primary" 
              onClick={() => setCurrentStep(3)}
            >
              Next
              <FaArrowRight className="ms-2" />
            </Button>
          )}
          
          {currentStep === 3 && paymentMethod && (
            <Button 
              variant="primary" 
              onClick={() => setCurrentStep(4)}
            >
              Review Order
              <FaArrowRight className="ms-2" />
            </Button>
          )}
        </div>
      )}

      {/* Address Form Modal */}
      <AddressForm
        show={showAddressForm}
        onHide={() => setShowAddressForm(false)}
        onSave={handleAddressFormSave}
        mode="add"
      />
    </Container>
  );
};

export default CheckoutFlow;
