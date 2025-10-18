import React from 'react';
import { Spinner } from 'react-bootstrap';

const LoadingSpinner = ({ 
  size = 'md', 
  variant = 'primary', 
  message = 'Loading...',
  className = '',
  centered = true 
}) => {
  const spinnerSize = size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : '';
  
  return (
    <div className={`${centered ? 'd-flex justify-content-center align-items-center' : ''} ${className}`} style={{ minHeight: centered ? '200px' : 'auto' }}>
      <div className="text-center">
        <Spinner animation="border" variant={variant} size={spinnerSize} />
        {message && <p className="mt-3 mb-0 text-muted">{message}</p>}
      </div>
    </div>
  );
};

export default LoadingSpinner;
