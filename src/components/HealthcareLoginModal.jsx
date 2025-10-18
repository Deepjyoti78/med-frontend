import React, { useState, useEffect } from 'react';
import { FaTimes, FaMobile, FaKey, FaArrowLeft, FaCheck, FaUserMd, FaPills, FaFlask, FaStethoscope } from 'react-icons/fa';
import { useUser } from '../context/UserContext';
import otpService from '../context/OTPService';
import './HealthcareLoginModal.css';

const HealthcareLoginModal = ({ show, onHide }) => {
    const { login } = useUser();
    const [currentStep, setCurrentStep] = useState('phone'); // 'phone', 'otp', 'success'
    const [formData, setFormData] = useState({
        phone: '',
        otp: '',
        isHealthcareProfessional: false
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [otpTimer, setOtpTimer] = useState(0);
    const [otpInputs, setOtpInputs] = useState(['', '', '', '', '', '']);
    const [currentSlide, setCurrentSlide] = useState(0);

    // Healthcare features slides
    const slides = [
        {
            icon: <FaPills />,
            title: "Order Medicines",
            description: "Get your prescribed medicines delivered to your doorstep with just a few clicks."
        },
        {
            icon: <FaFlask />,
            title: "Book Lab Tests",
            description: "Schedule lab tests and get results online from certified laboratories."
        },
        {
            icon: <FaStethoscope />,
            title: "Consult Doctors",
            description: "Connect with qualified doctors for online consultations and health advice."
        },
        {
            icon: <FaUserMd />,
            title: "Health Records",
            description: "Keep track of your medical history and prescriptions in one place."
        },
        {
            icon: <FaMobile />,
            title: "Health Reminders",
            description: "Never miss your medication with smart reminders and notifications."
        }
    ];

    // Auto-advance slides and prevent background scroll
    useEffect(() => {
        if (show) {
            // Prevent background scrolling
            document.body.style.overflow = 'hidden';
            
            if (currentStep === 'phone') {
                const interval = setInterval(() => {
                    setCurrentSlide((prev) => (prev + 1) % slides.length);
                }, 4000);
                return () => clearInterval(interval);
            }
        } else {
            // Restore background scrolling when modal closes
            document.body.style.overflow = 'unset';
        }
        
        // Cleanup function to ensure scrolling is restored
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [show, currentStep, slides.length]);

    // OTP Timer
    useEffect(() => {
        let interval = null;
        if (otpTimer > 0) {
            interval = setInterval(() => {
                setOtpTimer(timer => timer - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [otpTimer]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ 
            ...formData, 
            [name]: type === 'checkbox' ? checked : value 
        });
        setError('');
    };

    const handleOtpInputChange = (index, value) => {
        if (value.length <= 1 && /^\d*$/.test(value)) {
            const newOtpInputs = [...otpInputs];
            newOtpInputs[index] = value;
            setOtpInputs(newOtpInputs);
            
            // Auto-focus next input
            if (value && index < 5) {
                const nextInput = document.getElementById(`otp-${index + 1}`);
                if (nextInput) nextInput.focus();
            }
            
            // Auto-submit when all fields are filled
            const otpString = newOtpInputs.join('');
            if (otpString.length === 6) {
                setFormData({ ...formData, otp: otpString });
                handleOtpSubmit(otpString);
            }
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otpInputs[index] && index > 0) {
            const prevInput = document.getElementById(`otp-${index - 1}`);
            if (prevInput) prevInput.focus();
        }
    };

    const handlePhoneSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.phone) {
            setError('Please enter your mobile number');
            return;
        }

        if (formData.phone.length !== 10) {
            setError('Please enter a valid 10-digit mobile number');
            return;
        }

        try {
            setLoading(true);
            console.log('📱 Sending OTP to:', formData.phone);
            
            const result = await otpService.sendOTP(formData.phone);
            
            if (result.success) {
                setCurrentStep('otp');
                setOtpTimer(60);
                console.log('✅ OTP sent successfully');
            } else {
                setError(result.message || 'Failed to send OTP');
            }
        } catch (error) {
            console.error('Send OTP error:', error);
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleOtpSubmit = async (otpValue = null) => {
        const otp = otpValue || otpInputs.join('');
        setError('');

        if (!otp || otp.length !== 6) {
            setError('Please enter the complete 6-digit OTP');
            return;
        }

        try {
            setLoading(true);
            console.log('🔐 Verifying OTP:', otp);
            
            const result = await otpService.verifyOTP(formData.phone, otp);
            
            if (result.success) {
                setCurrentStep('success');
                
                // Login user after short success animation
                setTimeout(() => {
                    login(result.tokens, result.user);
                    handleClose();
                    console.log('✅ Login successful!');
                }, 1500);
            } else {
                setError(result.message || 'Invalid OTP. Please try again.');
                setOtpInputs(['', '', '', '', '', '']);
            }
        } catch (error) {
            console.error('Verify OTP error:', error);
            setError('Something went wrong. Please try again.');
            setOtpInputs(['', '', '', '', '', '']);
        } finally {
            setLoading(false);
        }
    };

    const resendOTP = async () => {
        if (otpTimer > 0) return;
        
        try {
            setLoading(true);
            setError('');
            
            const result = await otpService.sendOTP(formData.phone);
            
            if (result.success) {
                setOtpTimer(60);
                setError('');
                console.log('✅ OTP resent successfully');
            } else {
                setError(result.message || 'Failed to resend OTP');
            }
        } catch (error) {
            setError('Failed to resend OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setCurrentStep('phone');
        setFormData({ phone: '', otp: '', isHealthcareProfessional: false });
        setOtpInputs(['', '', '', '', '', '']);
        setError('');
        setOtpTimer(0);
        setCurrentSlide(0);
        onHide();
    };

    const goBack = () => {
        setCurrentStep('phone');
        setFormData({ ...formData, otp: '' });
        setOtpInputs(['', '', '', '', '', '']);
        setError('');
        setOtpTimer(0);
    };

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    };

    if (!show) return null;

    return (
        <div className="healthcare-login-overlay">
            <div className="healthcare-login-modal">
                {/* Left Panel - Illustration and Features */}
                <div className="left-panel">
                    <div className="illustration-container">
                        <div className="healthcare-illustration">
                            <div className="chair-illustration">
                                <div className="chair"></div>
                                <div className="person">
                                    <div className="person-body"></div>
                                    <div className="person-head"></div>
                                    <div className="phone">
                                        <div className="phone-screen">
                                            <div className="health-icon">+</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="content-slider">
                        <h2 className="slide-title">Make Healthcare Simpler</h2>
                        <p className="slide-description">
                            {slides[currentSlide].description}
                        </p>
                        
                        <div className="slide-controls">
                            <button className="slide-btn prev" onClick={prevSlide}>
                                <FaArrowLeft />
                            </button>
                            <div className="slide-dots">
                                {slides.map((_, index) => (
                                    <button
                                        key={index}
                                        className={`slide-dot ${index === currentSlide ? 'active' : ''}`}
                                        onClick={() => setCurrentSlide(index)}
                                    />
                                ))}
                            </div>
                            <button className="slide-btn next" onClick={nextSlide}>
                                <FaArrowLeft style={{ transform: 'rotate(180deg)' }} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Panel - Form */}
                <div className="right-panel">
                    <button className="close-btn" onClick={handleClose}>
                        <FaTimes />
                    </button>

                    <div className="form-container">
                        <h2 className="form-title">
                            {currentStep === 'phone' ? 'Sign Up' : 
                             currentStep === 'otp' ? 'Verify OTP' : 'Welcome!'}
                        </h2>
                        
                        <p className="form-subtitle">
                            {currentStep === 'phone' && 'Please enter your Mobile number to receive One Time Password (OTP)'}
                            {currentStep === 'otp' && `We've sent a 6-digit code to +91 ${formData.phone}`}
                            {currentStep === 'success' && 'You have successfully signed up!'}
                        </p>

                        {/* Error Message */}
                        {error && (
                            <div className="error-message">
                                <span>{error}</span>
                            </div>
                        )}

                        {/* Phone Number Step */}
                        {currentStep === 'phone' && (
                            <form onSubmit={handlePhoneSubmit} className="healthcare-form">
                                <div className="input-group">
                                    <label className="input-label">Enter Mobile Number</label>
                                    <div className="phone-input-wrapper">
                                        <span className="country-code">+91</span>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleInputChange}
                                            placeholder="Enter 10-digit mobile number"
                                            maxLength={10}
                                            className="phone-input"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="checkbox-group">
                                    <label className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            name="isHealthcareProfessional"
                                            checked={formData.isHealthcareProfessional}
                                            onChange={handleInputChange}
                                            className="checkbox-input"
                                        />
                                        <span className="checkbox-custom"></span>
                                        Are you a healthcare professional?
                                    </label>
                                </div>

                                <button 
                                    type="submit" 
                                    className="continue-btn"
                                    disabled={loading || !formData.phone}
                                >
                                    {loading ? (
                                        <>
                                            <div className="spinner"></div>
                                            Sending OTP...
                                        </>
                                    ) : (
                                        'CONTINUE'
                                    )}
                                </button>

                                <div className="login-link">
                                    <span>Have an account? </span>
                                    <button type="button" className="login-btn">Login</button>
                                </div>

                                <div className="terms">
                                    <p>
                                        By signing up, you agree to our{' '}
                                        <a href="#" className="terms-link">Terms and Conditions</a>
                                        {' '}&{' '}
                                        <a href="#" className="terms-link">Privacy Policy</a>
                                    </p>
                                </div>
                            </form>
                        )}

                        {/* OTP Step */}
                        {currentStep === 'otp' && (
                            <form onSubmit={(e) => { e.preventDefault(); handleOtpSubmit(); }} className="otp-form">
                                <div className="otp-inputs">
                                    {otpInputs.map((digit, index) => (
                                        <input
                                            key={index}
                                            id={`otp-${index}`}
                                            type="text"
                                            value={digit}
                                            onChange={(e) => handleOtpInputChange(index, e.target.value)}
                                            onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                            maxLength={1}
                                            className="otp-digit"
                                            disabled={loading}
                                        />
                                    ))}
                                </div>

                                <button 
                                    type="submit" 
                                    className="continue-btn"
                                    disabled={loading || otpInputs.some(digit => !digit)}
                                >
                                    {loading ? (
                                        <>
                                            <div className="spinner"></div>
                                            Verifying...
                                        </>
                                    ) : (
                                        'VERIFY & LOGIN'
                                    )}
                                </button>

                                <div className="resend-section">
                                    {otpTimer > 0 ? (
                                        <p>Resend OTP in {otpTimer}s</p>
                                    ) : (
                                        <button 
                                            type="button" 
                                            className="resend-btn"
                                            onClick={resendOTP}
                                            disabled={loading}
                                        >
                                            Resend OTP
                                        </button>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={goBack}
                                    className="back-to-phone"
                                >
                                    ← Change Mobile Number
                                </button>
                            </form>
                        )}

                        {/* Success Step */}
                        {currentStep === 'success' && (
                            <div className="success-content">
                                <div className="success-icon">
                                    <FaCheck />
                                </div>
                                <h3>Welcome to MediCare!</h3>
                                <p>You have successfully signed up. Redirecting to your dashboard...</p>
                                <div className="success-spinner">
                                    <div className="spinner"></div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HealthcareLoginModal;
