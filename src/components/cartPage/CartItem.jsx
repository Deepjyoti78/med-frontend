import { Row, Col, Card, Button, InputGroup } from 'react-bootstrap';
import { MdAdd } from "react-icons/md";
import { RiSubtractLine } from "react-icons/ri";
import { MdDeleteOutline } from "react-icons/md";
import { FaTimes } from "react-icons/fa";

const CartItem = ({ item, onQuantityChange, onRemove }) => {
    const productPrice = item.product?.price || item.price || 0;
    const subscriptionPrice = Math.round(productPrice * 0.9); // 10% discount for subscription

    // Get concise description - remove long descriptions
    const getConciseDescription = (description) => {
        if (!description) return "";
        // Keep only key info like pack size, quantity, etc.
        const keyInfo = description.match(/(\d+\s*(ml|mg|g|tablets?|capsules?|pieces?))/gi);
        return keyInfo ? keyInfo.join(" / ") : description.substring(0, 30) + "...";
    };

    return (
        <div className="cart-item-card">
            <div className="cart-item-content">
                {/* Remove Button */}
                <button 
                    className="remove-item-btn"
                    onClick={() => onRemove(item.product?.id || item.id)}
                >
                    <FaTimes />
                </button>

                {/* Product Image */}
                <div className="product-image">
                    <img 
                        src={item.product?.image_url || item.product?.image || "https://placehold.co/80x80/f8f9fa/dee2e6?text=Product"} 
                        alt={item.product?.name || "Medicine"} 
                        className="img-fluid"
                    />
                </div>

                {/* Product Details */}
                <div className="product-details">
                    <h5 className="product-name">
                        {item.product?.name || item.name || "Product"}
                    </h5>
                    <p className="product-specs">
                        {getConciseDescription(item.product?.description || item.description)} / x{item.quantity}
                    </p>
                    
                    {/* Pricing Options */}
                    <div className="pricing-options">
                        <label className="pricing-option">
                            <input type="radio" name={`pricing-${item.id}`} defaultChecked />
                            <span className="price-label">₹{productPrice}</span>
                        </label>
                        <label className="pricing-option">
                            <input type="radio" name={`pricing-${item.id}`} />
                            <span className="price-label">₹{subscriptionPrice} / month</span>
                        </label>
                    </div>
                </div>

                {/* Quantity Control */}
                <div className="quantity-section">
                    <div className="quantity-control">
                        <button
                            className="quantity-btn decrease"
                            onClick={() => onQuantityChange(item.id, 'remove')}
                            disabled={item.quantity <= 1}
                        >
                            <RiSubtractLine />
                        </button>
                        
                        <span className="quantity-number">{item.quantity}</span>
                        
                        <button
                            className="quantity-btn increase"
                            onClick={() => onQuantityChange(item.id, 'add')}
                        >
                            <MdAdd />
                        </button>
                    </div>
                </div>

                {/* Item Total */}
                <div className="item-total-section">
                    <div className="total-price">₹{item.subtotal || (productPrice * item.quantity).toFixed(2)}</div>
                    <div className="unit-price">₹{productPrice}</div>
                </div>
            </div>
        </div>
    );
};

export default CartItem;
