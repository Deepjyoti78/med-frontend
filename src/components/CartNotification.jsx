import React, { useState, useEffect } from 'react';
import { FaCheckCircle, FaExclamationTriangle, FaTimes } from 'react-icons/fa';
import './CartNotification.css';

const CartNotification = ({ show, productName, onClose, type = 'success' }) => {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 1000); // 1 second for all notifications

      return () => clearTimeout(timer);
    }
  }, [show, onClose, type]);

  if (!show) return null;

  const isError = type === 'error';
  const isSuccess = type === 'success';

  return (
    <div className={`cart-notification ${type}`}>
      <div className="cart-notification-content">
        <div className="notification-icon">
          {isError ? (
            <FaExclamationTriangle className="error-icon" />
          ) : (
            <FaCheckCircle className="success-icon" />
          )}
        </div>
        <div className="notification-text">
          <h4>{isError ? 'Error' : (productName.includes('removed') ? 'Removed from Cart' : 'Added to Cart')}</h4>
          <p>{productName}</p>
        </div>
        <button className="notification-close" onClick={onClose}>
          <FaTimes />
        </button>
      </div>
    </div>
  );
};

export default CartNotification;
