import React, { useState, useEffect } from 'react';
import { Card, Button, Alert, Spinner, Row, Col } from 'react-bootstrap';
import { FaPaypal, FaMoneyBillWave, FaCreditCard, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import orderService from '../context/OrderService';

const PaymentIntegration = ({ 
  amount, 
  orderId, 
  onPaymentSuccess, 
  onPaymentError,
  onPaymentCancel 
}) => {
  const [selectedMethod, setSelectedMethod] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  useEffect(() => {
    loadRazorpayScript();
  }, []);

  const loadRazorpayScript = () => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => setRazorpayLoaded(true);
    script.onerror = () => setError('Failed to load Razorpay script');
    document.body.appendChild(script);
  };

  const handlePaymentMethodSelect = (method) => {
    setSelectedMethod(method);
    setError(null);
  };

  const handleCODPayment = async () => {
    setLoading(true);
    setError(null);

    try {
      // For COD, we just need to confirm the order
      const result = {
        success: true,
        payment_method: 'COD',
        order_id: orderId,
        amount: amount,
        currency: 'INR',
        message: 'Order placed successfully. Pay on delivery.'
      };
      
      onPaymentSuccess(result);
    } catch (err) {
      setError(err.message);
      onPaymentError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRazorpayPayment = async () => {
    if (!razorpayLoaded) {
      setError('Razorpay is not loaded yet. Please try again.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create payment order
      const paymentData = await createRazorpayOrder();
      
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY || 'rzp_test_1234567890', // Replace with your Razorpay key
        amount: paymentData.amount,
        currency: paymentData.currency,
        name: 'MediCare',
        description: `Order #${orderId}`,
        order_id: paymentData.razorpay_order_id,
        handler: async (response) => {
          try {
            // Verify payment
            const verificationResult = await orderService.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_id: orderId
            });

            if (verificationResult.success) {
              onPaymentSuccess({
                success: true,
                payment_method: 'RAZORPAY',
                order_id: orderId,
                amount: amount,
                currency: 'INR',
                razorpay_payment_id: response.razorpay_payment_id,
                message: 'Payment successful!'
              });
            } else {
              throw new Error('Payment verification failed');
            }
          } catch (err) {
            setError(err.message);
            onPaymentError(err);
          }
        },
        prefill: {
          name: 'Customer Name', // You can get this from user context
          email: 'customer@example.com', // You can get this from user context
          contact: '9876543210' // You can get this from user context
        },
        notes: {
          order_id: orderId
        },
        theme: {
          color: '#7c3aed'
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            onPaymentCancel();
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      setError(err.message);
      onPaymentError(err);
    } finally {
      setLoading(false);
    }
  };

  const createRazorpayOrder = async () => {
    // This would typically call your backend to create a Razorpay order
    // For now, we'll return mock data
    return {
      amount: amount * 100, // Razorpay expects amount in paise
      currency: 'INR',
      razorpay_order_id: `order_${Date.now()}`,
      order_id: orderId
    };
  };

  const handlePayment = () => {
    if (selectedMethod === 'COD') {
      handleCODPayment();
    } else if (selectedMethod === 'RAZORPAY') {
      handleRazorpayPayment();
    }
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  return (
    <div>
      <h5 className="mb-4">Select Payment Method</h5>
      
      {error && (
        <Alert variant="danger" className="mb-4">
          <FaExclamationTriangle className="me-2" />
          {error}
        </Alert>
      )}

      <Row>
        <Col md={6}>
          <Card 
            className={`mb-3 ${selectedMethod === 'COD' ? 'border-primary' : ''}`}
            style={{ cursor: 'pointer' }}
            onClick={() => handlePaymentMethodSelect('COD')}
          >
            <Card.Body className="text-center">
              <FaMoneyBillWave size={48} className="text-success mb-3" />
              <h6>Cash on Delivery</h6>
              <p className="text-muted small mb-3">
                Pay when your order is delivered. No additional charges.
              </p>
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-bold">₹{amount}</span>
                {selectedMethod === 'COD' && (
                  <span className="badge bg-primary">Selected</span>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6}>
          <Card 
            className={`mb-3 ${selectedMethod === 'RAZORPAY' ? 'border-primary' : ''}`}
            style={{ cursor: 'pointer' }}
            onClick={() => handlePaymentMethodSelect('RAZORPAY')}
          >
            <Card.Body className="text-center">
              <FaPaypal size={48} className="text-primary mb-3" />
              <h6>Online Payment</h6>
              <p className="text-muted small mb-3">
                Pay securely with Razorpay. All major cards accepted.
              </p>
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-bold">₹{amount}</span>
                {selectedMethod === 'RAZORPAY' && (
                  <span className="badge bg-primary">Selected</span>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {selectedMethod && (
        <div className="mt-4">
          <Card className="bg-light">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h6 className="mb-0">Payment Summary</h6>
                <span className="h5 text-primary mb-0">{formatAmount(amount)}</span>
              </div>
              
              <div className="d-flex justify-content-between text-muted small mb-3">
                <span>Payment Method:</span>
                <span>
                  {selectedMethod === 'COD' ? (
                    <><FaMoneyBillWave className="me-1" />Cash on Delivery</>
                  ) : (
                    <><FaPaypal className="me-1" />Online Payment</>
                  )}
                </span>
              </div>
              
              <div className="d-flex justify-content-between text-muted small mb-3">
                <span>Order ID:</span>
                <span>#{orderId}</span>
              </div>

              {selectedMethod === 'RAZORPAY' && !razorpayLoaded && (
                <Alert variant="warning" className="mb-3">
                  <Spinner animation="border" size="sm" className="me-2" />
                  Loading payment gateway...
                </Alert>
              )}

              <Button 
                variant="success" 
                size="lg" 
                onClick={handlePayment}
                disabled={loading || (selectedMethod === 'RAZORPAY' && !razorpayLoaded)}
                className="w-100"
              >
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    {selectedMethod === 'COD' ? (
                      <>
                        <FaMoneyBillWave className="me-2" />
                        Place Order (COD)
                      </>
                    ) : (
                      <>
                        <FaCreditCard className="me-2" />
                        Pay with Razorpay
                      </>
                    )}
                  </>
                )}
              </Button>
            </Card.Body>
          </Card>
        </div>
      )}

      {/* Payment Security Info */}
      <div className="mt-4">
        <Card className="bg-light">
          <Card.Body>
            <h6 className="mb-3">
              <FaCheckCircle className="me-2 text-success" />
              Payment Security
            </h6>
            <div className="row">
              <div className="col-md-6">
                <ul className="list-unstyled small text-muted">
                  <li>• SSL encrypted transactions</li>
                  <li>• PCI DSS compliant</li>
                </ul>
              </div>
              <div className="col-md-6">
                <ul className="list-unstyled small text-muted">
                  <li>• Secure payment gateway</li>
                  <li>• 24/7 fraud monitoring</li>
                </ul>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
    </div>
  );
};

export default PaymentIntegration;
