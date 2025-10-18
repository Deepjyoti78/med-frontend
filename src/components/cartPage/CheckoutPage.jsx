import React, { useState, useEffect } from "react";
import { Container, Row, Col, Form, Button, Card } from "react-bootstrap";
import { useCart } from '../../context/Cartcontext';
import { Link } from "react-router-dom";
import { FaMinus, FaPlus, FaTimes, FaArrowLeft } from "react-icons/fa";
import '../../styles/checkout-styles.css';

const CheckoutPage = ({ geoLocation }) => {
    const { cartItem, TotalCartPrice, updateQuantity, removeFromCart } = useCart();

    console.log(cartItem, "useCartuseCartuseCart");
    console.log(geoLocation, "local");

    const [formData, setFormData] = useState({
        name: "",
        lastname: "",
        Streetaddress: "",
        town: "",
        State: "",
        Postcode: "",
        Phone: "",
        Emailaddress: ""
    });

    const [couponCode, setCouponCode] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState(null);

    // Calculate totals
    const subtotal = TotalCartPrice();
    const shipping = subtotal > 500 ? 0 : 50; // Free shipping over ₹500
    const tax = subtotal * 0.18; // 18% GST
    const discount = appliedCoupon ? subtotal * 0.1 : 0; // 10% discount if coupon applied
    const total = subtotal + shipping + tax - discount;


    useEffect(() => {
        if (geoLocation) {
            setFormData(prev => ({
                ...prev,
                Streetaddress: geoLocation?.suburb || "",
                town: geoLocation?.city || "",
                State: geoLocation?.city_district || "",
                Postcode: geoLocation?.postcode || ""
            }));
        }
    }, [geoLocation]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log(formData, "address");
    };

    const handleCouponApply = () => {
        if (couponCode.trim()) {
            setAppliedCoupon(couponCode);
            setCouponCode("");
        }
    };

    const handleQuantityChange = (itemId, action) => {
        updateQuantity(itemId, action);
    };

    const handleRemoveItem = (itemId) => {
        removeFromCart(itemId);
    };

    return (
        <div className="modern-checkout-page">
            <Container className="checkout-container my-5">
                {/* Back to Cart Link */}
                <div className="checkout-header mb-4">
                    <Link to="/cart" className="back-to-cart-link">
                        <FaArrowLeft className="me-2" />
                        Back to Cart
                    </Link>
                </div>

                <Row className="checkout-layout">
                    {/* Left Column - Cart Items and Coupon */}
                    <Col lg={8} className="cart-section">
                        <div className="cart-header">
                            <h2 className="cart-title">YOUR CART</h2>
                        </div>

                        {/* Cart Items */}
                        <div className="cart-items-container">
                            {cartItem?.map((item, index) => (
                                <div key={item.id || index} className="cart-item">
                                    <div className="cart-item-content">
                                        <div className="item-image">
                                            <img 
                                                src={item.product?.image_url || item.product?.image || "https://placehold.co/80x80/f8f9fa/dee2e6?text=Product"} 
                                                alt={item.product?.name || item.name} 
                                                className="img-fluid"
                                            />
                                        </div>
                                        
                                        <div className="item-details">
                                            <h5 className="item-name">{item.product?.name || item.name}</h5>
                                            <p className="item-specs">
                                                {item.product?.description || item.description} • x{item.quantity}
                                            </p>
                                            
                                            <div className="pricing-options">
                                                <label className="pricing-option">
                                                    <input type="radio" name={`pricing-${item.id}`} defaultChecked />
                                                    <span className="price">₹{item.product?.price || item.price}</span>
                                                </label>
                                                <label className="pricing-option">
                                                    <input type="radio" name={`pricing-${item.id}`} />
                                                    <span className="price">₹{(item.product?.price * 0.9 || item.price * 0.9).toFixed(0)} / month</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div className="item-controls">
                                            <div className="quantity-control">
                                                <button 
                                                    className="quantity-btn"
                                                    onClick={() => handleQuantityChange(item.id, 'remove')}
                                                    disabled={item.quantity <= 1}
                                                >
                                                    <FaMinus />
                                                </button>
                                                <span className="quantity-display">{item.quantity}</span>
                                                <button 
                                                    className="quantity-btn"
                                                    onClick={() => handleQuantityChange(item.id, 'add')}
                                                >
                                                    <FaPlus />
                                                </button>
                                            </div>
                                            
                                            <div className="item-total">
                                                <span className="total-price">₹{item.subtotal || (item.product?.price * item.quantity || item.price * item.quantity).toFixed(2)}</span>
                                                <span className="unit-price">₹{item.product?.price || item.price}</span>
                                            </div>
                                            
                                            <button 
                                                className="remove-btn"
                                                onClick={() => handleRemoveItem(item.id)}
                                            >
                                                <FaTimes />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Coupon Section */}
                        <div className="coupon-section">
                            <h4 className="coupon-title">Have a coupon? Enter your code.</h4>
                            <div className="coupon-input-group">
                                <input 
                                    type="text" 
                                    placeholder="Coupon code" 
                                    className="coupon-input"
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value)}
                                />
                                <button 
                                    className="apply-btn"
                                    onClick={handleCouponApply}
                                >
                                    APPLY
                                </button>
                                <button className="update-cart-btn">
                                    <FaArrowLeft className="me-1" />
                                    UPDATE CART
                                </button>
                            </div>
                            {appliedCoupon && (
                                <div className="applied-coupon">
                                    <span>Coupon "{appliedCoupon}" applied!</span>
                                    <button onClick={() => setAppliedCoupon(null)}>×</button>
                                </div>
                            )}
                        </div>
                    </Col>

                    {/* Right Column - Cart Totals */}
                    <Col lg={4} className="totals-section">
                        <div className="cart-totals">
                            <h2 className="totals-title">CART TOTALS</h2>
                            
                            <div className="totals-content">
                                <div className="total-row">
                                    <span className="total-label">Shipping (3-5 Business Days)</span>
                                    <span className="total-value">{shipping === 0 ? 'Free' : `₹${shipping}`}</span>
                                </div>
                                
                                <div className="total-row">
                                    <span className="total-label">TAX (estimated for India)</span>
                                    <span className="total-value">₹{tax.toFixed(2)}</span>
                                </div>
                                
                                <div className="total-row">
                                    <span className="total-label">Subtotal</span>
                                    <span className="total-value">₹{subtotal.toFixed(2)}</span>
                                </div>
                                
                                {discount > 0 && (
                                    <div className="total-row discount-row">
                                        <span className="total-label">Discount</span>
                                        <span className="total-value">-₹{discount.toFixed(2)}</span>
                                    </div>
                                )}
                                
                                <div className="total-divider"></div>
                                
                                <div className="total-row final-total">
                                    <span className="total-label">Total</span>
                                    <span className="total-value">₹{total.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="checkout-actions">
                                <Button as={Link} to="/PaymentPage" className="checkout-btn">
                                    PROCEED TO CHECKOUT
                                </Button>
                                <Link to="/product" className="continue-shopping-link">
                                    <FaArrowLeft className="me-2" />
                                    CONTINUE SHOPPING
                                </Link>
                            </div>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default CheckoutPage;
