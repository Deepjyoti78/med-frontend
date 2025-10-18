import React, { useState } from 'react';
import { Button, Form, Alert, Spinner } from 'react-bootstrap';
import { FaTag, FaTimes, FaCheck } from 'react-icons/fa';
import { useCoupon } from '../context/CouponContext';
import '../styles/coupon-styles.css';

const CouponInput = ({ cartTotal, onCouponApplied, onCouponRemoved, className = '' }) => {
    const [couponCode, setCouponCode] = useState('');
    const { appliedCoupon, couponLoading, couponError, applyCoupon, removeCoupon } = useCoupon();

    const handleApplyCoupon = async () => {
        if (!couponCode.trim()) return;
        
        const result = await applyCoupon(couponCode, cartTotal);
        if (result) {
            onCouponApplied && onCouponApplied(result);
        }
    };

    const handleRemoveCoupon = () => {
        removeCoupon();
        setCouponCode('');
        onCouponRemoved && onCouponRemoved();
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleApplyCoupon();
        }
    };

    return (
        <div className={`coupon-input-container ${className}`}>
            {!appliedCoupon ? (
                <div className="coupon-input-section">
                    <div className="coupon-input-header">
                        <FaTag className="coupon-icon" />
                        <span className="coupon-label">Have a coupon code?</span>
                    </div>
                    
                    <div className="coupon-input-group">
                        <Form.Control
                            type="text"
                            placeholder="Enter coupon code"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                            onKeyPress={handleKeyPress}
                            className="coupon-input"
                            disabled={couponLoading}
                        />
                        <Button
                            variant="primary"
                            onClick={handleApplyCoupon}
                            disabled={!couponCode.trim() || couponLoading}
                            className="apply-coupon-btn"
                        >
                            {couponLoading ? (
                                <Spinner animation="border" size="sm" />
                            ) : (
                                'Apply'
                            )}
                        </Button>
                    </div>
                    
                    {couponError && (
                        <Alert variant="danger" className="coupon-error">
                            {couponError}
                        </Alert>
                    )}
                </div>
            ) : (
                <div className="coupon-applied-section">
                    <div className="coupon-applied-info">
                        <div className="coupon-code-display">
                            <FaCheck className="success-icon" />
                            <span className="coupon-code">{appliedCoupon.code}</span>
                            <span className="coupon-discount">
                                {appliedCoupon.type === 'PERCENTAGE' 
                                    ? `${appliedCoupon.value}% OFF`
                                    : `₹${appliedCoupon.value} OFF`
                                }
                            </span>
                        </div>
                        <div className="coupon-amount">
                            -₹{appliedCoupon.amount.toFixed(2)}
                        </div>
                    </div>
                    <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={handleRemoveCoupon}
                        className="remove-coupon-btn"
                    >
                        <FaTimes />
                    </Button>
                </div>
            )}
        </div>
    );
};

export default CouponInput;
