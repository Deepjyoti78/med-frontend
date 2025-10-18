import React, { useState } from 'react';
import { Container, Row, Col, Button, Form } from 'react-bootstrap';
import { useCart } from '../context/Cartcontext';
import { useCoupon } from '../context/CouponContext';
import { Link, useNavigate } from 'react-router-dom';
import { FaTimes, FaMinus, FaPlus } from 'react-icons/fa';
import CouponInput from '../components/CouponInput';
import DiscountDisplay from '../components/DiscountDisplay';
import CartNotification from '../components/CartNotification';
import '../styles/cart-styles.css';

function Cart() {
    const { cartItem, removeFromCart, updateQuantity, TotalCartPrice, loading, notification, hideNotification } = useCart();
    const { appliedCoupon, calculateDiscount, calculateFinalTotal } = useCoupon();
    const navigate = useNavigate();

    const handleQuantityChange = (productId, action, event) => {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        console.log('🔄 Cart: handleQuantityChange called', { productId, action });
        updateQuantity(productId, action);
    };

    const handleRemoveItem = (productId, event) => {
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }
        console.log('🗑️ Cart: handleRemoveItem called', { productId });
        removeFromCart(productId);
    };

    const handleCouponApply = () => {
        // TODO: Implement coupon logic
        console.log('Applying coupon');
    };

    const handleCheckout = () => {
        console.log('🛒 Proceeding to checkout...');
        navigate('/checkout');
    };

    // Calculate cart totals with error handling
    const subtotal = TotalCartPrice ? TotalCartPrice() : 0;
    const shipping = subtotal > 500 ? 0 : 50;
    const tax = 0; // No tax for demo
    const discount = appliedCoupon ? calculateDiscount(subtotal) : 0;
    const total = calculateFinalTotal(subtotal + shipping + tax);

    // Debug logging
    console.log('Cart component render:', {
        cartItem: cartItem,
        cartItemLength: cartItem?.length || 0,
        loading: loading
    });

    // Add safety checks
    if (!cartItem || !Array.isArray(cartItem)) {
        console.error('Cart items is not an array:', cartItem);
        return (
            <div className="minimal-cart-page">
                <Container className="py-5 text-center">
                    <h3>Loading cart...</h3>
                    <p>Please wait while we load your cart items.</p>
                </Container>
            </div>
        );
    }

    return (
        <div className="minimal-cart-page">
            {/* Cart Notification */}
            <CartNotification
                show={notification.show}
                productName={notification.productName}
                type={notification.type}
                onClose={hideNotification}
            />
            {cartItem.length > 0 ? (
                <Container className="py-5" style={{ maxWidth: '1200px' }}>
                    <Row className="g-4">
                        {/* Left Column - Cart Items */}
                        <Col lg={8} md={12}>
                            <div className="cart-items-section">
                                <h2 className="cart-section-title mb-4">YOUR CART</h2>
                                
                                {/* Cart Items */}
                                <div className="cart-items-list">
                                    {cartItem.map(item => {
                                        // Add safety checks for each item
                                        if (!item || !item.product) {
                                            console.error('Invalid cart item:', item);
                                            return null;
                                        }
                                        
                                        return (
                                        <div key={item.id} className="cart-item-row">
                                            {/* Remove Button */}
                                            <div className="remove-btn-container">
                                                <button 
                                                    className="remove-btn"
                                                    onClick={(e) => handleRemoveItem(item.product?.id || item.id, e)}
                                                    title="Remove item"
                                                    type="button"
                                                >
                                                    <FaTimes size={12} />
                                                </button>
                                            </div>

                                            {/* Product Image */}
                                            <div className="product-image-container">
                                                <img 
                                                    src={item.product?.image_url || item.product?.image || '/Img/productitem.png'} 
                                                    alt={item.product?.name || 'Product'} 
                                                    className="product-image"
                                                />
                                            </div>

                                            {/* Product Details */}
                                            <div className="product-details">
                                                <h6 className="product-name">
                                                    {item.product?.name || 'Product Name'}
                                                </h6>
                                                <p className="product-variant">
                                                    {item.product?.category?.name || item.product?.category || 'Medicine'} • {item.product?.brand?.name || item.product?.brand || 'Generic'}
                                                </p>
                                                <div className="product-price">
                                                    ₹{Number(item.product?.price || 0).toFixed(2)}
                                                </div>
                                            </div>

                                            {/* Price Options */}
                                            <div className="price-options">
                                                <div className="price-selection">
                                                    <label className="price-option selected">
                                                        <input type="radio" name={`price-${item.id}`} defaultChecked />
                                                        <span className="price-text">One-time</span>
                                                    </label>
                                                    <label className="price-option">
                                                        <input type="radio" name={`price-${item.id}`} />
                                                        <span className="price-text">Subscribe</span>
                                                    </label>
                                                </div>
                                            </div>

                                            {/* Quantity Controls */}
                                            <div className="quantity-controls">
                                                <button 
                                                    className={`qty-btn ${item.quantity <= 1 ? 'disabled' : ''}`}
                                                    onClick={(e) => {
                                                        if (item.quantity > 1) {
                                                            handleQuantityChange(item.product?.id || item.id, 'remove', e);
                                                        }
                                                    }}
                                                    title="Decrease quantity"
                                                    type="button"
                                                >
                                                    <FaMinus size={10} />
                                                </button>
                                                <span className="qty-display">{item.quantity}</span>
                                                <button 
                                                    className="qty-btn"
                                                    onClick={(e) => handleQuantityChange(item.product?.id || item.id, 'add', e)}
                                                    title="Increase quantity"
                                                    type="button"
                                                >
                                                    <FaPlus size={10} />
                                                </button>
                                            </div>

                                            {/* Total Price */}
                                            <div className="total-price">
                                                <div className="price-main">₹{(Number(item.product?.price || 0) * item.quantity).toFixed(2)}</div>
                                            </div>
                                        </div>
                                        );
                                    })}
                                </div>

                                {/* Coupon Section */}
                                <CouponInput 
                                    cartTotal={subtotal + shipping + tax}
                                    onCouponApplied={() => {
                                        console.log('Coupon applied successfully');
                                    }}
                                    onCouponRemoved={() => {
                                        console.log('Coupon removed');
                                    }}
                                />
                            </div>
                        </Col>

                        {/* Right Column - Cart Totals */}
                        <Col lg={4} md={12}>
                            <div className="cart-totals-section">
                                <h2 className="cart-section-title mb-4">CART TOTALS</h2>
                                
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
                                    
                                    {/* Discount Row - Show when coupon is applied */}
                                    {appliedCoupon && (
                                        <div className="total-row discount-row">
                                            <span className="total-label">
                                                Discount ({appliedCoupon.code})
                                            </span>
                                            <span className="total-value discount-value">
                                                -₹{discount.toFixed(2)}
                                            </span>
                                        </div>
                                    )}
                                    
                                    <hr className="total-divider" />
                                    
                                    <div className="total-row final-total">
                                        <span className="total-label">Total</span>
                                        <span className="total-value">₹{total.toFixed(2)}</span>
                                    </div>
                                </div>

                                <div className="checkout-actions">
                                    <Button 
                                        className="checkout-btn w-100"
                                        size="lg"
                                        onClick={handleCheckout}
                                    >
                                        PROCEED TO CHECKOUT
                                    </Button>
                                    
                                    <Link to="/product" className="continue-link">
                                        ← CONTINUE SHOPPING
                                    </Link>
                                </div>
                            </div>
                        </Col>
                    </Row>
                </Container>
            ) : (
                <div className="empty-cart-container text-center my-5">
                    <div className='empty-cart-image mx-auto mb-4'>
                        <img 
                            src="/Img/empty-cart.png" 
                            alt="Empty Cart" 
                            style={{width:"250px", height:"250px", objectFit:"contain"}} 
                        />
                    </div>
                    <h3 className="mb-3">Your cart is empty</h3>
                    <p className="text-muted mb-4">Add some products to get started</p>
                    <Link to="/product">
                        <Button 
                            size="lg" 
                            style={{
                                backgroundColor: "#0552AA", 
                                borderColor: "#0552AA",
                                padding: "12px 40px", 
                                fontWeight: "600"
                            }}
                        >
                            Browse Products
                        </Button>
                    </Link>
                </div>
            )}
        </div>
    );
}

export default Cart;
