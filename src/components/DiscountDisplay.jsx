import React from 'react';
import { useCoupon } from '../context/CouponContext';
import { FaTag } from 'react-icons/fa';

const DiscountDisplay = ({ originalTotal, className = '' }) => {
    const { appliedCoupon, calculateDiscount, calculateFinalTotal } = useCoupon();

    if (!appliedCoupon) return null;

    const discountAmount = calculateDiscount(originalTotal);
    const finalTotal = calculateFinalTotal(originalTotal);

    return (
        <div className={`discount-display ${className}`}>
            <div className="discount-row">
                <span className="discount-label">
                    <FaTag className="me-1" />
                    Discount ({appliedCoupon.code})
                </span>
                <span className="discount-amount">
                    -₹{discountAmount.toFixed(2)}
                </span>
            </div>
            <div className="final-total-row">
                <span className="final-total-label">Final Total</span>
                <span className="final-total-amount">
                    ₹{finalTotal.toFixed(2)}
                </span>
            </div>
        </div>
    );
};

export default DiscountDisplay;
