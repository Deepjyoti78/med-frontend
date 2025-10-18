import React, { useContext } from 'react';
import { Button } from 'react-bootstrap';
import { FaShoppingCart, FaCheck } from 'react-icons/fa';
import { Cartcontext } from '../context/Cartcontext';

const AddToCartButton = ({ product, variant = 'primary', size = 'sm', className = '', children }) => {
  const { addToCart, addedToCart, isProductInCart } = useContext(Cartcontext);
  const isAdded = isProductInCart(product.id);

  const handleAddToCart = () => {
    addToCart(product, 1); // Explicitly set quantity to 1
  };

  return (
    <Button
      variant={isAdded ? 'success' : variant}
      size={size}
      className={`position-relative ${className}`}
      onClick={handleAddToCart}
      disabled={isAdded}
    >
      {isAdded ? (
        <>
          <FaCheck className="me-2" />
          Added
        </>
      ) : (
        <>
          <FaShoppingCart className="me-2" />
          {children || 'Add to Cart'}
        </>
      )}
    </Button>
  );
};

export default AddToCartButton;
