import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Modal, Badge } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { 
  getFeaturedLabTests, 
  getLabServices, 
  getAvailableTimeSlots, 
  createLabBooking, 
  getUserLabBookings 
} from '../context/ApiService';
import { FaCalendarAlt, FaMapMarkerAlt, FaPhone, FaUser, FaEnvelope, FaFlask, FaCheckCircle, FaClock, FaTimes } from 'react-icons/fa';
import './LabBookingComponent.css';

const LabBookingComponent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData, isLoggedIn } = useUser();

  // API Data State
  const [featuredTests, setFeaturedTests] = useState([]);
  const [labServices, setLabServices] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [userBookings, setUserBookings] = useState([]);

  // UI State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Form State
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTest, setSelectedTest] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [formData, setFormData] = useState({
    patientName: '',
    patientAge: '',
    patientGender: '',
    patientPhone: '',
    patientEmail: '',
    address: '',
    notes: ''
  });

  // Modal State
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingId, setBookingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize component
  useEffect(() => {
    console.log('🚀 LabBookingComponent initialized');
    loadInitialData();
    
    // Pre-fill form with user data if available
    if (userData) {
      setFormData(prev => ({
        ...prev,
        patientName: userData.name || '',
        patientEmail: userData.email || '',
        patientPhone: userData.mobile || ''
      }));
    }

    // Handle pre-selected test from navigation
    if (location.state?.selectedTest) {
      setSelectedTest(location.state.selectedTest);
    }
  }, [userData, location.state]);

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoggedIn) {
      console.log('⚠️ User not logged in, redirecting to profile');
      navigate('/profile', { state: { from: '/lab-booking' } });
    }
  }, [isLoggedIn, navigate]);

  // Load initial data
  const loadInitialData = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('📋 Loading initial data...');
      
      // Load featured tests (no auth required)
      const featuredResponse = await getFeaturedLabTests();
      console.log('✅ Featured tests loaded:', featuredResponse.data);
      setFeaturedTests(featuredResponse.data || []);

      // Load lab services (auth required)
      const servicesResponse = await getLabServices();
      console.log('✅ Lab services loaded:', servicesResponse.data);
      setLabServices(servicesResponse.data || []);

      // Load user bookings (auth required)
      const bookingsResponse = await getUserLabBookings();
      console.log('✅ User bookings loaded:', bookingsResponse.data);
      setUserBookings(bookingsResponse.data || []);

    } catch (err) {
      console.error('❌ Error loading initial data:', err);
      setError(`Failed to load data: ${err.response?.data?.message || err.message}`);
      
      // Set fallback data
      setFeaturedTests([]);
      setLabServices([]);
      setUserBookings([]);
    } finally {
      setLoading(false);
    }
  };

  // Load available time slots
  const loadTimeSlots = async (serviceId, date) => {
    if (!serviceId || !date) return;

    setLoading(true);
    setError(null);

    try {
      console.log('⏰ Loading time slots for service:', serviceId, 'date:', date);
      const response = await getAvailableTimeSlots(serviceId, date);
      console.log('✅ Time slots loaded:', response.data);
      setAvailableSlots(response.data || []);
    } catch (err) {
      console.error('❌ Error loading time slots:', err);
      setError(`Failed to load time slots: ${err.response?.data?.message || err.message}`);
      setAvailableSlots([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle test selection
  const handleTestSelect = (test) => {
    console.log('🔬 Test selected:', test);
    setSelectedTest(test);
    setSelectedTimeSlot(null);
    setAvailableSlots([]);
    nextStep(); // Go to test info step
  };

  // Handle date selection
  const handleDateSelect = (date) => {
    console.log('📅 Date selected:', date);
    setSelectedDate(date);
    setSelectedTimeSlot(null);
    
    if (selectedTest) {
      loadTimeSlots(selectedTest.id, date);
    }
  };

  // Handle time slot selection
  const handleTimeSlotSelect = (slot) => {
    console.log('⏰ Time slot selected:', slot);
    setSelectedTimeSlot(slot);
  };

  // Handle booking submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      console.log('📝 Submitting booking...');
      
      // Validate required fields
      if (!selectedTest) {
        throw new Error('Please select a test');
      }
      if (!selectedDate) {
        throw new Error('Please select a date');
      }
      if (!selectedTimeSlot) {
        throw new Error('Please select a time slot');
      }
      if (!formData.patientName || !formData.patientAge || !formData.patientGender || !formData.patientPhone) {
        throw new Error('Please fill in all required fields');
      }

      // Prepare booking data
      const bookingData = {
        service_id: selectedTest.id,
        patient_name: formData.patientName.trim(),
        patient_age: parseInt(formData.patientAge),
        patient_gender: formData.patientGender,
        patient_phone: formData.patientPhone.trim(),
        patient_email: formData.patientEmail.trim(),
        address: formData.address.trim(),
        appointment_date: selectedDate,
        time_slot_id: selectedTimeSlot.id,
        notes: formData.notes.trim(),
        total_amount: selectedTest.price || 299
      };

      console.log('📝 Booking data prepared:', bookingData);

      console.log('📋 Booking data:', bookingData);

      // Create booking
      const response = await createLabBooking(bookingData);
      console.log('✅ Booking created successfully:', response.data);
      
      setBookingId(response.data.id || response.data.booking_id);
      setSuccess('Booking created successfully!');
      setShowSuccessModal(true);
      
      // Refresh bookings list
      await loadInitialData();
      
      // Reset form
      setSelectedTest(null);
      setSelectedDate('');
      setSelectedTimeSlot(null);
      setFormData({
        patientName: userData?.name || '',
        patientEmail: userData?.email || '',
        patientPhone: userData?.mobile || '',
        patientAge: '',
        patientGender: '',
        address: '',
        notes: ''
      });

    } catch (err) {
      console.error('❌ Error creating booking:', err);
      setError(`Failed to create booking: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get minimum date (tomorrow)
  const getMinDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 1);
    return today.toISOString().split('T')[0];
  };

  // Get maximum date (30 days from now)
  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    return maxDate.toISOString().split('T')[0];
  };

  // Format time for display
  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Navigation functions
  const nextStep = () => {
    setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const goToStep = (step) => {
    setCurrentStep(step);
  };

  // Step validation
  const canProceedToStep = (step) => {
    switch (step) {
      case 1:
        return true;
      case 2:
        return selectedTest !== null;
      case 3:
        return selectedTest !== null;
      case 4:
        return selectedTest !== null && selectedDate !== '' && selectedTimeSlot !== null;
      default:
        return false;
    }
  };

  // Show loading state
  if (loading && featuredTests.length === 0 && labServices.length === 0) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <Spinner animation="border" variant="primary" size="lg" />
          <h5 className="mt-3">Loading Lab Booking System...</h5>
          <p className="text-muted">Please wait while we fetch the latest test information</p>
        </div>
      </Container>
    );
  }

  // Show error state
  if (error && featuredTests.length === 0 && labServices.length === 0) {
    return (
      <Container className="py-5">
        <Alert variant="danger" className="text-center">
          <Alert.Heading>Unable to Load Lab Services</Alert.Heading>
          <p>{error}</p>
          <Button variant="primary" onClick={loadInitialData}>
            Try Again
          </Button>
        </Alert>
      </Container>
    );
  }

  // Show login required message
  if (!isLoggedIn) {
    return (
      <Container className="py-5">
        <Alert variant="info" className="text-center">
          <Alert.Heading>Login Required</Alert.Heading>
          <p>Please log in to book a lab test.</p>
          <Button variant="primary" onClick={() => navigate('/profile')}>
            Go to Login
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5 lab-booking-container">
      {/* Header */}
      <div className="text-center mb-5">
        <h1 className="fw-bold mb-3 lab-booking-title">
          <FaFlask className="me-2" />
          Book Lab Test
        </h1>
        <p className="text-muted fs-5">Schedule your health checkup with ease</p>
      </div>

      {/* Progress Indicator */}
      <div className="booking-progress mb-5">
        <div className="progress-steps">
          {[
            { step: 1, title: 'Select Test', icon: FaFlask },
            { step: 2, title: 'Test Info', icon: FaCheckCircle },
            { step: 3, title: 'Date & Time', icon: FaCalendarAlt },
            { step: 4, title: 'Confirm', icon: FaUser }
          ].map(({ step, title, icon: Icon }) => {
            const isActive = currentStep === step;
            const isCompleted = currentStep > step;
            const canAccess = canProceedToStep(step);
            
            return (
              <div
                key={step}
                className={`progress-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''} ${canAccess ? 'clickable' : ''}`}
                onClick={() => canAccess && goToStep(step)}
              >
                <div className="step-circle">
                  {isCompleted ? (
                    <FaCheckCircle className="step-icon" />
                  ) : (
                    <Icon className="step-icon" />
                  )}
                </div>
                <div className="step-title">{title}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          <Alert.Heading>Error!</Alert.Heading>
          <p>{error}</p>
        </Alert>
      )}

      {/* Success Alert */}
      {success && (
        <Alert variant="success" dismissible onClose={() => setSuccess(null)}>
          <Alert.Heading>Success!</Alert.Heading>
          <p>{success}</p>
        </Alert>
      )}

      <Row>
        {/* Main Content */}
        <Col lg={8}>
          {/* Step 1: Select Test */}
          {currentStep === 1 && (
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header className="lab-card-header">
                <h5 className="mb-0 fw-bold">
                  <FaFlask className="me-2" />
                  Select Lab Test
                </h5>
              </Card.Header>
              <Card.Body className="p-4">
                {/* Featured Tests */}
                {featuredTests.length > 0 && (
                  <div className="mb-4">
                    <h6 className="fw-bold mb-3">Featured Tests</h6>
                    <Row className="g-3">
                      {featuredTests.map((test) => (
                        <Col key={test.id} xs={12} md={6}>
                          <Card
                            className={`h-100 test-card ${selectedTest?.id === test.id ? 'selected' : ''}`}
                            onClick={() => handleTestSelect(test)}
                          >
                            <Card.Body className="p-3">
                              <h6 className="fw-bold mb-2">{test.name}</h6>
                              <p className="text-muted small mb-2">
                                {test.description?.substring(0, 100)}...
                              </p>
                              <div className="d-flex justify-content-between align-items-center">
                                <span className="h6 text-success mb-0">₹{test.price}</span>
                                {test.category && (
                                  <Badge bg="primary">{test.category}</Badge>
                                )}
                              </div>
                            </Card.Body>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  </div>
                )}

                {/* All Lab Services */}
                {labServices.length > 0 && (
                  <div>
                    <h6 className="fw-bold mb-3">All Available Tests</h6>
                    <Row className="g-3">
                      {labServices.map((service) => (
                        <Col key={service.id} xs={12} md={6}>
                          <Card
                            className={`h-100 test-card ${selectedTest?.id === service.id ? 'selected' : ''}`}
                            onClick={() => handleTestSelect(service)}
                          >
                            <Card.Body className="p-3">
                              <h6 className="fw-bold mb-2">{service.name}</h6>
                              <p className="text-muted small mb-2">
                                {service.description?.substring(0, 100)}...
                              </p>
                              <div className="d-flex justify-content-between align-items-center">
                                <span className="h6 text-success mb-0">₹{service.price}</span>
                                {service.duration && (
                                  <small className="text-muted">
                                    <FaClock className="me-1" />
                                    {service.duration}
                                  </small>
                                )}
                              </div>
                            </Card.Body>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  </div>
                )}

                {featuredTests.length === 0 && labServices.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-muted">No tests available at the moment.</p>
                    <Button variant="primary" onClick={loadInitialData}>
                      Refresh
                    </Button>
                  </div>
                )}
              </Card.Body>
            </Card>
          )}

          {/* Step 2: Test Information */}
          {currentStep === 2 && selectedTest && (
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header className="lab-card-header">
                <h5 className="mb-0 fw-bold">
                  <FaCheckCircle className="me-2" />
                  Test Information
                </h5>
              </Card.Header>
              <Card.Body className="p-4">
                {/* Selected Test Details */}
                <div className="selected-test-info mb-4">
                  <div className="d-flex align-items-center mb-3">
                    <div className="test-icon me-3">
                      <FaFlask className="fs-2 text-primary" />
                    </div>
                    <div className="flex-grow-1">
                      <h4 className="mb-1">{selectedTest.name}</h4>
                      <p className="text-muted mb-0">{selectedTest.category || 'Lab Test'}</p>
                    </div>
                    <div className="price-badge">
                      <Badge bg="success" className="fs-6 px-3 py-2">
                        ₹{selectedTest.price || 299}
                      </Badge>
                    </div>
                  </div>
                  
                  {/* Test Description */}
                  <div className="test-description mb-4">
                    <h6 className="fw-bold mb-2">About This Test</h6>
                    <p className="text-muted">
                      {selectedTest.description || 'A comprehensive lab test to assess your health status. This test provides detailed insights into various health parameters.'}
                    </p>
                  </div>

                  {/* Test Details */}
                  <div className="test-details mb-4">
                    <Row>
                      <Col md={6}>
                        <div className="detail-item mb-3">
                          <h6 className="fw-bold text-primary mb-1">Test Duration</h6>
                          <p className="mb-0">15-30 minutes</p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="detail-item mb-3">
                          <h6 className="fw-bold text-primary mb-1">Sample Type</h6>
                          <p className="mb-0">{selectedTest.sample_type || 'Blood Sample'}</p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="detail-item mb-3">
                          <h6 className="fw-bold text-primary mb-1">Fasting Required</h6>
                          <p className="mb-0">{selectedTest.fasting_required ? 'Yes (8-12 hours)' : 'No'}</p>
                        </div>
                      </Col>
                      <Col md={6}>
                        <div className="detail-item mb-3">
                          <h6 className="fw-bold text-primary mb-1">Report Delivery</h6>
                          <p className="mb-0">24-48 hours</p>
                        </div>
                      </Col>
                    </Row>
                  </div>

                  {/* What's Included */}
                  <div className="whats-included mb-4">
                    <h6 className="fw-bold mb-3">What's Included</h6>
                    <ul className="list-unstyled">
                      <li className="mb-2">
                        <FaCheckCircle className="text-success me-2" />
                        Professional sample collection
                      </li>
                      <li className="mb-2">
                        <FaCheckCircle className="text-success me-2" />
                        Accurate lab testing
                      </li>
                      <li className="mb-2">
                        <FaCheckCircle className="text-success me-2" />
                        Digital report delivery
                      </li>
                      <li className="mb-2">
                        <FaCheckCircle className="text-success me-2" />
                        Doctor consultation (if needed)
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Navigation Buttons */}
                <div className="d-flex justify-content-between">
                  <Button variant="outline-secondary" onClick={prevStep}>
                    ← Back to Test Selection
                  </Button>
                  <Button variant="primary" onClick={nextStep}>
                    Continue to Date & Time →
                  </Button>
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Step 3: Select Date and Time */}
          {currentStep === 3 && selectedTest && (
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header className="lab-card-header">
                <h5 className="mb-0 fw-bold">
                  <FaCalendarAlt className="me-2" />
                  Select Date & Time
                </h5>
              </Card.Header>
              <Card.Body className="p-4">
                {/* Selected Test Info */}
                <div className="mb-4 p-3 bg-light rounded">
                  <h6 className="fw-bold mb-1">{selectedTest.name}</h6>
                  <p className="text-muted small mb-0">Price: ₹{selectedTest.price}</p>
                  <Button 
                    variant="outline-secondary" 
                    size="sm" 
                    onClick={() => goToStep(1)}
                    className="mt-2"
                  >
                    <FaTimes className="me-1" />
                    Change Test
                  </Button>
                </div>

                {/* Date Selection */}
                <Row className="mb-4">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label className="fw-bold">Select Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={selectedDate}
                        onChange={(e) => handleDateSelect(e.target.value)}
                        min={getMinDate()}
                        max={getMaxDate()}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                {/* Time Slots */}
                {selectedDate && (
                  <div>
                    <h6 className="fw-bold mb-3">Available Time Slots</h6>
                    {loading ? (
                      <div className="text-center py-3">
                        <Spinner animation="border" variant="primary" size="sm" />
                        <p className="mt-2 text-muted">Loading available slots...</p>
                      </div>
                    ) : availableSlots.length > 0 ? (
                      <Row className="g-2">
                        {availableSlots.map((slot) => (
                          <Col key={slot.id} xs={6} md={4} lg={3}>
                            <Button
                              variant={selectedTimeSlot?.id === slot.id ? 'primary' : 'outline-primary'}
                              className={`w-100 time-slot-btn ${!slot.available ? 'disabled' : ''}`}
                              onClick={() => slot.available && handleTimeSlotSelect(slot)}
                              disabled={!slot.available}
                            >
                              {formatTime(slot.start_time)}
                              {slot.capacity && (
                                <small className="d-block">
                                  {slot.capacity} slots
                                </small>
                              )}
                            </Button>
                          </Col>
                        ))}
                      </Row>
                    ) : (
                      <Alert variant="warning">
                        No time slots available for this date. Please select another date.
                      </Alert>
                    )}
                  </div>
                )}
              </Card.Body>
              
              {/* Navigation Buttons */}
              <Card.Footer className="bg-light">
                <div className="d-flex justify-content-between">
                  <Button variant="outline-secondary" onClick={prevStep}>
                    ← Back to Test Info
                  </Button>
                  <Button 
                    variant="primary" 
                    onClick={nextStep}
                    disabled={!selectedDate || !selectedTimeSlot}
                  >
                    Continue to Patient Info →
                  </Button>
                </div>
              </Card.Footer>
            </Card>
          )}

          {/* Step 4: Patient Information */}
          {currentStep === 4 && selectedTest && selectedDate && selectedTimeSlot && (
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header className="lab-card-header">
                <h5 className="mb-0 fw-bold">
                  <FaUser className="me-2" />
                  Patient Information
                </h5>
              </Card.Header>
              <Card.Body className="p-4">
                <Form onSubmit={handleSubmit}>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Patient Name *</Form.Label>
                        <Form.Control
                          type="text"
                          name="patientName"
                          value={formData.patientName}
                          onChange={handleInputChange}
                          required
                          placeholder="Enter patient's full name"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Age *</Form.Label>
                        <Form.Control
                          type="number"
                          name="patientAge"
                          value={formData.patientAge}
                          onChange={handleInputChange}
                          min="1"
                          max="120"
                          required
                          placeholder="Enter age"
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Gender *</Form.Label>
                        <Form.Select
                          name="patientGender"
                          value={formData.patientGender}
                          onChange={handleInputChange}
                          required
                        >
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Phone Number *</Form.Label>
                        <Form.Control
                          type="tel"
                          name="patientPhone"
                          value={formData.patientPhone}
                          onChange={handleInputChange}
                          required
                          placeholder="Enter phone number"
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email</Form.Label>
                        <Form.Control
                          type="email"
                          name="patientEmail"
                          value={formData.patientEmail}
                          onChange={handleInputChange}
                          placeholder="Enter email address"
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>Address</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Enter full address"
                    />
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label>Additional Notes</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="Any special instructions or notes..."
                    />
                  </Form.Group>

                  <div className="d-flex justify-content-between">
                    <Button 
                      variant="outline-secondary" 
                      onClick={prevStep}
                    >
                      ← Back to Date & Time
                    </Button>
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={isSubmitting}
                      style={{ minWidth: '150px' }}
                    >
                      {isSubmitting ? (
                        <>
                          <Spinner size="sm" className="me-2" />
                          Creating Booking...
                        </>
                      ) : (
                        'Confirm Booking'
                      )}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          )}
        </Col>

        {/* Booking Summary Sidebar */}
        <Col lg={4}>
          <Card className="border-0 shadow-sm sticky-top booking-summary-card">
            <Card.Header className="lab-card-header">
              <h5 className="mb-0 fw-bold">Booking Summary</h5>
            </Card.Header>
            <Card.Body className="p-4">
              {selectedTest && (
                <div className="mb-3">
                  <h6 className="fw-bold mb-1">Test</h6>
                  <p className="mb-0 text-muted">{selectedTest.name}</p>
                  <div className="d-flex justify-content-between align-items-center mt-2">
                    <span>Price:</span>
                    <span className="fw-bold text-success">₹{selectedTest.price}</span>
                  </div>
                </div>
              )}

              {selectedDate && (
                <div className="mb-3">
                  <h6 className="fw-bold mb-1">Date</h6>
                  <p className="mb-0 text-muted">{formatDate(selectedDate)}</p>
                </div>
              )}

              {selectedTimeSlot && (
                <div className="mb-3">
                  <h6 className="fw-bold mb-1">Time</h6>
                  <p className="mb-0 text-muted">
                    {formatTime(selectedTimeSlot.start_time)} - {formatTime(selectedTimeSlot.end_time)}
                  </p>
                </div>
              )}

              {/* User Bookings */}
              {userBookings.length > 0 && (
                <div className="mt-4">
                  <h6 className="fw-bold mb-3">Your Recent Bookings</h6>
                  {userBookings.slice(0, 3).map((booking) => (
                    <div key={booking.id} className="mb-2 p-2 bg-light rounded small">
                      <div className="fw-bold">{booking.service?.name || 'Lab Test'}</div>
                      <div className="text-muted">
                        {formatDate(booking.appointment_date)} at {formatTime(booking.time_slot?.start_time)}
                      </div>
                      <Badge 
                        bg={booking.status === 'confirmed' ? 'success' : 
                           booking.status === 'pending' ? 'warning' : 'secondary'}
                        className="mt-1"
                      >
                        {booking.status}
                      </Badge>
                    </div>
                  ))}
                  {userBookings.length > 3 && (
                    <Button 
                      variant="outline-primary" 
                      size="sm" 
                      className="w-100 mt-2"
                      onClick={() => setShowBookingModal(true)}
                    >
                      View All Bookings
                    </Button>
                  )}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Success Modal */}
      <Modal show={showSuccessModal} onHide={() => setShowSuccessModal(false)} centered>
        <Modal.Body className="text-center p-5">
          <FaCheckCircle size={64} className="text-success mb-3" />
          <h4 className="fw-bold mb-3">🎉 Booking Confirmed!</h4>
          <p className="text-muted mb-2">
            Your lab test has been successfully booked.
          </p>
          <p className="fw-bold text-primary mb-4">
            Booking ID: {bookingId}
          </p>
          
          {selectedTest && selectedDate && selectedTimeSlot && (
            <div className="bg-light p-3 rounded mb-4">
              <h6 className="fw-bold mb-2">Booking Details:</h6>
              <p className="mb-1"><strong>Test:</strong> {selectedTest.name}</p>
              <p className="mb-1"><strong>Date:</strong> {formatDate(selectedDate)}</p>
              <p className="mb-0"><strong>Time:</strong> {formatTime(selectedTimeSlot.start_time)} - {formatTime(selectedTimeSlot.end_time)}</p>
            </div>
          )}
          
          <div className="d-grid gap-2">
            <Button
              variant="primary"
              onClick={() => {
                setShowSuccessModal(false);
                navigate('/');
              }}
            >
              🏠 Go to Homepage
            </Button>
            <Button
              variant="outline-primary"
              onClick={() => {
                setShowSuccessModal(false);
                window.location.reload();
              }}
            >
              🔬 Book Another Test
            </Button>
          </div>
        </Modal.Body>
      </Modal>

      {/* Bookings Modal */}
      <Modal show={showBookingModal} onHide={() => setShowBookingModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Your Lab Bookings</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {userBookings.length > 0 ? (
            <div className="space-y-3">
              {userBookings.map((booking) => (
                <Card key={booking.id} className="mb-3">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="fw-bold">{booking.service?.name || 'Lab Test'}</h6>
                        <p className="text-muted mb-1">
                          {formatDate(booking.appointment_date)} at {formatTime(booking.time_slot?.start_time)}
                        </p>
                        <p className="text-muted small mb-0">
                          Patient: {booking.patient_name}
                        </p>
                      </div>
                      <Badge 
                        bg={booking.status === 'confirmed' ? 'success' : 
                           booking.status === 'pending' ? 'warning' : 'secondary'}
                      >
                        {booking.status}
                      </Badge>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted">No bookings found.</p>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default LabBookingComponent;
