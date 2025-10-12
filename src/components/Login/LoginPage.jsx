import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from "react-bootstrap";
import { useApiData } from "../../context/Datacontext.jsx";
import OtpInput from './OtpInput';
import { useNavigate } from "react-router-dom";

const LoginPage = () => {
  const { setUserRegistrationFormData, fetchRegistrationUser, SetVerifyOtp, isLoggedIn } = useApiData();

  const [phoneError, setPhoneError] = useState("");
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [showNameInput, setShowNameInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [userName, setUserName] = useState("");

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    mobile: "",
  });

  // Redirect if already logged in
  useEffect(() => {
    if (isLoggedIn) {
      navigate('/', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setPhoneError("");
    
    // Mobile Validations 
    const regex = /^[0-9]+$/;
    if (formData.mobile.length !== 10 || !regex.test(formData.mobile)) {
      setPhoneError("Please enter a valid 10-digit mobile number");
      return;
    }

    setIsLoading(true);
    
    // For demo purposes, skip API call and go directly to name input
    setTimeout(() => {
      setSuccessMessage("Please enter your name to continue!");
      setShowOtpInput(false);
      setShowNameInput(true);
      setIsLoading(false);
    }, 500); // Small delay to simulate API call
  };

  const onOtpSubmit = async (Otp) => {
    setErrorMessage("");
    setIsLoading(true);
    
    try {
      // For demo purposes, accept any 6-digit OTP
      if (Otp.length === 6) {
        setSuccessMessage("OTP verified! Please enter your name to continue.");
        setShowOtpInput(false);
        setShowNameInput(true);
        setIsLoading(false);
      } else {
        setErrorMessage("Please enter a valid 6-digit OTP.");
        setIsLoading(false);
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Invalid OTP. Please try again.");
      setIsLoading(false);
    }
  };

  const handleNameSubmit = async () => {
    if (!userName.trim()) {
      setErrorMessage("Please enter your name");
      return;
    }

    setIsLoading(true);
    
    try {
      // Complete login with name
      const Data = {
        "mobile": formData.mobile,
        "otp": "123456", // For demo purposes
        "name": userName.trim()
      };
      
      await SetVerifyOtp(Data);
      setSuccessMessage("Login successful!");
      
      // Redirect to homepage after successful login
      setTimeout(() => {
        navigate("/", { replace: true });
      }, 1000);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Container fluid className="d-flex align-items-center justify-content-center pt-5">
      <Row className="w-100">
        <Col md={{ span: 4, offset: 4 }}>
          <Card className="border-0 shadow-sm">
            {errorMessage && (
              <Alert variant="danger" className="mb-0">
                {errorMessage}
              </Alert>
            )}
            {successMessage && (
              <Alert variant="success" className="mb-0">
                {successMessage}
              </Alert>
            )}
            
            <Card.Body>
              {showNameInput ? (
                <>
                  <h3 className="text-center mb-4">Enter Your Name</h3>
                  <p className="text-center">Please enter your name to complete registration</p>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="userName"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                      disabled={isLoading}
                    />
                  </Form.Group>

                  <div className="d-grid gap-2">
                    <Button 
                      style={{backgroundColor:"#0552aa"}}
                      onClick={handleNameSubmit}
                      disabled={isLoading || !userName.trim()}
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
                          Completing Login...
                        </>
                      ) : (
                        "Complete Login"
                      )}
                    </Button>
                    
                    <Button
                      variant="link"
                      onClick={() => {
                        setShowNameInput(false);
                        setShowOtpInput(true);
                        setErrorMessage("");
                        setSuccessMessage("");
                      }}
                    >
                      Back to OTP
                    </Button>
                  </div>
                </>
              ) : showOtpInput ? (
                <>
                  <h3 className="text-center mb-4">Verify OTP</h3>
                  <p className="text-center">Enter OTP sent to <strong>{formData.mobile}</strong></p>
                  <OtpInput 
                    length={6} 
                    onOtpSubmit={onOtpSubmit} 
                    isLoading={isLoading}
                  />
                  <div className="text-center mt-3">
                    <Button
                      variant="link"
                      onClick={() => {
                        setShowOtpInput(false);
                        setErrorMessage("");
                        setSuccessMessage("");
                      }}
                    >
                      Change mobile number
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-center mb-4">Login</h3>
                  <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3" controlId="mobile">
                      <Form.Label>Mobile Number<span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="tel"
                        name="mobile"
                        maxLength={10}
                        placeholder="Enter 10 digit mobile number"
                        value={formData.mobile}
                        onChange={handleChange}
                        isInvalid={!!phoneError}
                        disabled={isLoading}
                        required
                      />
                      <Form.Control.Feedback type="invalid">
                        {phoneError}
                      </Form.Control.Feedback>
                    </Form.Group>

                    <div className="d-grid">
                      <Button 
                        style={{backgroundColor:"#0552aa"}} 
                        type="submit"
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
                          "Get OTP"
                        )}
                      </Button>
                    </div>
                  </Form>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default LoginPage;
