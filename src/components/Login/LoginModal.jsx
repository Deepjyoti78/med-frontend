import React, { useState, useEffect, useRef } from "react";
import { Modal, Form, Button, Alert, Spinner } from "react-bootstrap";
import { useUser } from "../../context/UserContext";
import { useNavigate } from "react-router-dom";
import OtpInput from './OtpInput';
import otpService from "../../context/OTPService";
import './LoginModal.css';

const LoginModal = ({ show, onHide }) => {
  const { login } = useUser();
  const timerRef = useRef(null);
  const navigate = useNavigate();

  const [phoneError, setPhoneError] = useState("");
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [mobile, setMobile] = useState("");

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  const handleMobileChange = (e) => {
    setMobile(e.target.value);
  };

  const startResendTimer = () => {
    setResendTimer(60);
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    timerRef.current = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          timerRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setPhoneError("");
    
    // Mobile Validations 
    const regex = /^[0-9]+$/;
    if (mobile.length !== 10 || !regex.test(mobile)) {
      setPhoneError("Please enter a valid 10-digit mobile number");
      return;
    }

    setIsLoading(true);
    try {
      const response = await otpService.sendOTP(mobile);
      if (response.success) {
        setShowOtpInput(true);
        setSuccessMessage(response.message || "OTP sent successfully!");
        startResendTimer();
      } else {
        setErrorMessage(response.message);
      }
    } catch (error) {
      setErrorMessage("Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const onOtpSubmit = async (otp) => {
    setErrorMessage("");
    setIsLoading(true);
    
    try {
      const response = await otpService.verifyOTP(mobile, otp);
      
      if (response.success) {
        // Create user data from backend response
        const userData = {
          mobile: response.user.mobile,
          created_at: response.user.created_at,
          name: `User${mobile.slice(-4)}`, // Generate a default name
          email: '',
          profilePicture: '/Img/user.png'
        };
        
        // Login with tokens and user data
        login(response.tokens, userData);
        
        setSuccessMessage("Login successful!");
        
        // Close modal and redirect to homepage
        setTimeout(() => {
          onHide();
          navigate('/');
        }, 1500);
      } else {
        setErrorMessage(response.message);
      }
    } catch (error) {
      setErrorMessage("Invalid OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };


  const handleClose = () => {
    // Reset states when closing
    setShowOtpInput(false);
    setMobile("");
    setSuccessMessage("");
    setErrorMessage("");
    setPhoneError("");
    setResendTimer(0);
    // Clear any running timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    onHide();
  };

  const renderContent = () => {
    // Mobile number input step
    if (!showOtpInput) {
      return (
        <>
          <div className="text-center mb-4">
            <h5 className="mb-2">Quick Login / Sign Up</h5>
            <p className="text-muted small">
              Please enter your mobile number to receive OTP
            </p>
          </div>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Mobile Number<span className="text-danger">*</span></Form.Label>
              <Form.Control
                type="tel"
                name="mobile"
                maxLength={10}
                placeholder="Enter 10 digit mobile number"
                value={mobile}
                onChange={handleMobileChange}
                isInvalid={!!phoneError}
                disabled={isLoading}
              />
              <Form.Control.Feedback type="invalid">
                {phoneError}
              </Form.Control.Feedback>
            </Form.Group>
            <Button
              type="submit"
              className="w-100 mb-3"
              style={{
                background: "linear-gradient(135deg, #0552AA 0%, #044089 100%)",
                border: "none",
                borderRadius: "8px",
                padding: "12px",
                fontSize: "16px",
                fontWeight: "600"
              }}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                    className="me-2"
                  />
                  Sending OTP...
                </>
              ) : (
                "Continue"
              )}
            </Button>
            <div className="text-center">
              <small className="text-muted">
                By clicking continue, you agree to our{' '}
                <a href="#" className="text-decoration-none">Terms of Use</a>
                {' & '}
                <a href="#" className="text-decoration-none">Privacy Policy</a>
              </small>
            </div>
          </Form>
        </>
      );
    }

    // OTP input step
    if (showOtpInput) {
      return (
        <>
          <div className="text-center mb-4">
            <h5 className="mb-2">Enter Verification Code</h5>
            <p className="text-muted small">
              We've sent a 6-digit OTP to <strong>{mobile}</strong>
              <br />
              <small className="text-info">Please check your mobile for the OTP</small>
            </p>
          </div>
          <OtpInput 
            length={6} 
            onOtpSubmit={onOtpSubmit} 
            isLoading={isLoading}
          />
          <div className="mt-4 text-center">
            <div className="d-flex justify-content-center align-items-center gap-2 mb-3">
              <Button
                variant="link"
                className="p-0"
                onClick={() => {
                  setShowOtpInput(false);
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
              >
                Change mobile number
              </Button>
              <span className="text-muted">|</span>
              <Button
                variant="link"
                className="p-0"
                onClick={() => handleSubmit({ preventDefault: () => {} })}
                disabled={resendTimer > 0 || isLoading}
              >
                {resendTimer > 0 
                  ? `Resend OTP in ${resendTimer}s` 
                  : 'Resend OTP'}
              </Button>
            </div>
            <small className="text-muted">
              Having trouble? Please contact support
            </small>
          </div>
        </>
      );
    }


    return null;
  };

  return (
    <Modal 
      show={show} 
      onHide={handleClose}
      centered
      size="lg"
      className="login-modal"
    >
      <Modal.Header closeButton className="border-0">
        <img
          src="/Img/logo.png"
          alt="Medicare Plus Logo"
          style={{ height: "40px" }}
        />
      </Modal.Header>
      <Modal.Body className="p-0">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-5 bg-light p-4 d-none d-md-block">
              <div className="h-100 d-flex flex-column justify-content-between">
                <div>
                  <h4 className="mb-3" style={{ color: "#0552aa" }}>Welcome to Medicare Plus</h4>
                  <p className="text-muted">Your trusted healthcare partner</p>
                </div>
                <div>
                  <img 
                    src="/Img/ProductBacImg.png" 
                    alt="Healthcare" 
                    className="img-fluid mb-4" 
                    style={{ maxWidth: "80%" }}
                  />
                </div>
                <div className="benefits-list">
                  <h6 className="mb-3">Benefits of joining:</h6>
                  <ul className="list-unstyled">
                    <li className="mb-2">✓ Quick medicine delivery</li>
                    <li className="mb-2">✓ Access to lab tests</li>
                    <li className="mb-2">✓ Order history tracking</li>
                    <li className="mb-2">✓ Exclusive healthcare offers</li>
                    <li className="mb-2">✓ 24/7 customer support</li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="col-md-7 p-4">
              {(errorMessage || successMessage) && (
                <Alert variant={errorMessage ? "danger" : "success"} className="mb-3">
                  {errorMessage || successMessage}
                </Alert>
              )}
              
              {renderContent()}

              <div className="mt-4 text-center">
                <small className="text-muted">
                  By logging in, you agree to our
                  <br />
                  <a href="#" className="text-decoration-none">Terms and Conditions</a> & <a href="#" className="text-decoration-none">Privacy Policy</a>
                </small>
              </div>
            </div>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default LoginModal;