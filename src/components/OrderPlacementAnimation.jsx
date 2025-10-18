import React, { useState, useEffect } from 'react';
import { Modal, Spinner } from 'react-bootstrap';
import { FaCheckCircle, FaTruck, FaCreditCard, FaClock, FaRocket, FaShieldAlt } from 'react-icons/fa';
import '../styles/order-animation-styles.css';

const OrderPlacementAnimation = ({ show, onComplete }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [isProcessing, setIsProcessing] = useState(false);

    const steps = [
        {
            icon: <FaShieldAlt />,
            title: 'Securing Payment',
            description: 'Validating payment with bank-grade security...',
            duration: 2000
        },
        {
            icon: <FaCheckCircle />,
            title: 'Order Confirmed',
            description: 'Your order has been successfully placed!',
            duration: 1500
        },
        {
            icon: <FaRocket />,
            title: 'Processing Order',
            description: 'Preparing your items for dispatch...',
            duration: 2000
        }
    ];

    useEffect(() => {
        if (show) {
            setIsProcessing(true);
            setCurrentStep(0);
            
            const processSteps = async () => {
                for (let i = 0; i < steps.length; i++) {
                    setCurrentStep(i);
                    await new Promise(resolve => setTimeout(resolve, steps[i].duration));
                }
                
                // Final completion
                setTimeout(() => {
                    setIsProcessing(false);
                    onComplete && onComplete();
                }, 1000);
            };

            processSteps();
        }
    }, [show]);

    const currentStepData = steps[currentStep] || steps[0];

    return (
        <Modal 
            show={show} 
            centered 
            backdrop="static" 
            keyboard={false}
            className="order-placement-modal"
            size="sm"
        >
            <Modal.Body className="text-center p-4">
                <div className="order-animation-container">
                    {/* Success Icon */}
                    <div className="success-icon-container">
                        <FaCheckCircle className="success-icon" />
                        <div className="success-ripple"></div>
                    </div>

                    {/* Main Content */}
                    <div className="animation-content">
                        <h3 className="animation-title">Order Placed Successfully!</h3>
                        <p className="animation-message">
                            Your order has been confirmed and will be processed shortly.
                        </p>
                    </div>

                    {/* Current Step */}
                    <div className="current-step">
                        <div className="step-icon">
                            {currentStepData.icon}
                        </div>
                        <h5 className="step-title">{currentStepData.title}</h5>
                        <p className="step-description">{currentStepData.description}</p>
                    </div>

                    {/* Progress Indicator */}
                    <div className="progress-indicator">
                        <div className="progress-dots">
                            {steps.map((_, index) => (
                                <div 
                                    key={index}
                                    className={`progress-dot ${index <= currentStep ? 'active' : ''}`}
                                ></div>
                            ))}
                        </div>
                    </div>
                </div>
            </Modal.Body>
        </Modal>
    );
};

export default OrderPlacementAnimation;
