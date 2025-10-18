import React, { createContext, useContext, useState } from 'react';
import { API_BASE_URL } from './ApiService';

const CouponContext = createContext();

export const CouponProvider = ({ children }) => {
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponLoading, setCouponLoading] = useState(false);
    const [couponError, setCouponError] = useState(null);

    // Apply coupon code
    const applyCoupon = async (couponCode, cartTotal) => {
        if (!couponCode.trim()) {
            setCouponError('Please enter a coupon code');
            return null;
        }

        setCouponLoading(true);
        setCouponError(null);

        try {
            console.log('🎫 Applying coupon:', { couponCode, cartTotal });
            
            // Try your backend first
            const response = await fetch(`${API_BASE_URL}/orders/apply-coupon/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('Access') || localStorage.getItem('accessToken')}`
                },
                body: JSON.stringify({
                    coupon_code: couponCode.trim(),
                    cart_total: cartTotal
                })
            });

            if (response.ok) {
                const data = await response.json();
                
                if (data.success) {
                    setAppliedCoupon({
                        code: data.coupon_code,
                        type: data.discount_type,
                        value: data.discount_value,
                        amount: data.discount_amount,
                        newTotal: data.new_total,
                        message: data.message
                    });
                    setCouponError(null);
                    return data;
                } else {
                    setCouponError(data.message || 'Invalid coupon code');
                    setAppliedCoupon(null);
                    return null;
                }
            } else {
                // Fallback to mock validation if backend doesn't have coupon endpoint
                console.log('Backend coupon endpoint not available, using fallback validation');
                return await applyCouponFallback(couponCode, cartTotal);
            }
        } catch (error) {
            console.error('Error applying coupon:', error);
            // Fallback to mock validation
            return await applyCouponFallback(couponCode, cartTotal);
        } finally {
            setCouponLoading(false);
        }
    };

    // Fallback coupon validation (for when backend doesn't have coupon endpoint)
    const applyCouponFallback = async (couponCode, cartTotal) => {
        console.log('Using fallback coupon validation');
        
        // Mock coupon validation
        const validCoupons = {
            'WELCOME10': { type: 'PERCENTAGE', value: 10, minAmount: 100, maxDiscount: 50 },
            'WELCOME 10': { type: 'PERCENTAGE', value: 10, minAmount: 100, maxDiscount: 50 },
            'SAVE20': { type: 'PERCENTAGE', value: 20, minAmount: 200, maxDiscount: 100 },
            'FLAT50': { type: 'FIXED', value: 50, minAmount: 100, maxDiscount: 50 },
            'FIRSTORDER': { type: 'PERCENTAGE', value: 15, minAmount: 150, maxDiscount: 75 }
        };
        
        // Normalize coupon code - remove spaces and convert to uppercase
        const normalizedCode = couponCode.trim().replace(/\s+/g, '').toUpperCase();
        const couponData = validCoupons[normalizedCode] || validCoupons[couponCode.trim().toUpperCase()];
        
        if (couponData && cartTotal >= couponData.minAmount) {
            let discountAmount;
            if (couponData.type === 'PERCENTAGE') {
                discountAmount = Math.min((cartTotal * couponData.value) / 100, couponData.maxDiscount);
            } else {
                discountAmount = Math.min(couponData.value, couponData.maxDiscount);
            }
            
            const newTotal = cartTotal - discountAmount;
            
            const result = {
                success: true,
                coupon_code: couponCode.trim().toUpperCase(),
                discount_type: couponData.type,
                discount_value: couponData.value,
                discount_amount: discountAmount,
                new_total: newTotal,
                message: 'Coupon applied successfully!'
            };
            
            setAppliedCoupon({
                code: result.coupon_code,
                type: result.discount_type,
                value: result.discount_value,
                amount: result.discount_amount,
                newTotal: result.new_total,
                message: result.message
            });
            setCouponError(null);
            return result;
        } else {
            const errorMessage = !couponData 
                ? 'Invalid coupon code' 
                : `Minimum order amount of ₹${couponData.minAmount} required`;
                
            setCouponError(errorMessage);
            setAppliedCoupon(null);
            return null;
        }
    };

    // Remove applied coupon
    const removeCoupon = () => {
        setAppliedCoupon(null);
        setCouponError(null);
    };

    // Calculate discount amount
    const calculateDiscount = (originalTotal) => {
        if (!appliedCoupon) return 0;
        return appliedCoupon.amount || 0;
    };

    // Calculate final total
    const calculateFinalTotal = (originalTotal) => {
        if (!appliedCoupon) return originalTotal;
        return appliedCoupon.newTotal || originalTotal;
    };

    const value = {
        appliedCoupon,
        couponLoading,
        couponError,
        applyCoupon,
        removeCoupon,
        calculateDiscount,
        calculateFinalTotal
    };

    return (
        <CouponContext.Provider value={value}>
            {children}
        </CouponContext.Provider>
    );
};

export const useCoupon = () => {
    const context = useContext(CouponContext);
    if (!context) {
        throw new Error('useCoupon must be used within a CouponProvider');
    }
    return context;
};
