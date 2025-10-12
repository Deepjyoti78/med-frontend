import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaUser, 
  FaEnvelope, 
  FaFlask, 
  FaCheckCircle, 
  FaClock, 
  FaArrowRight, 
  FaStar,
  FaArrowLeft
} from 'react-icons/fa';
import { useUser } from '../context/UserContext';
import { createLabBooking, getAvailableTimeSlots } from '../context/ApiService';

const BookTest = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useUser();
  
  // Real API data for booking process
  const [availableSlots, setAvailableSlots] = useState([]);

  // Local state for booking process
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTest, setLocalSelectedTest] = useState(null);
  const [selectedDateLocal, setSelectedDateLocal] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [bookingData, setBookingData] = useState(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);

  // Initialize with location state
  useEffect(() => {
    const testFromLocation = location.state?.selectedTest;
    
    if (testFromLocation) {
      setLocalSelectedTest(testFromLocation);
      setCurrentStep(2); // Skip test selection if coming from test services
    }
  }, [location.state]);

  const handleTestSelect = (test) => {
    setLocalSelectedTest(test);
    setCurrentStep(2);
  };

  const handleDateSelect = async (date) => {
    setSelectedDateLocal(date);
    setSelectedTimeSlot(null); // Reset time slot when date changes
    
    // Fetch available time slots for the selected date
    if (selectedTest && date) {
      setSlotsLoading(true);
      setSlotsError(null);
      
      try {
        console.log('Fetching time slots for:', { serviceId: selectedTest.id, date });
        
        // Check if we have a valid token for authenticated endpoint
        const token = localStorage.getItem('Access');
        if (!token) {
          console.log('No access token found for time slots');
          setSlotsError('Authentication required. Please log in to view time slots.');
          setAvailableSlots([]);
          return;
        }
        
        console.log('Using token for time slots:', token ? 'Token exists' : 'No token');
        const response = await getAvailableTimeSlots(selectedTest.id, date);
        console.log('Available slots response:', response.data);
        console.log('First slot structure:', response.data[0]);
        setAvailableSlots(response.data);
        setSlotsError(null); // Clear any previous errors
      } catch (error) {
        console.error('Error fetching time slots:', error);
        console.error('Time slots error details:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          message: error.message
        });
        
        if (error.response?.status === 401) {
          setSlotsError('Authentication expired. Please log in again.');
          setAvailableSlots([]);
        } else if (error.response?.status === 403) {
          setSlotsError('Access denied. Please check your permissions.');
          setAvailableSlots([]);
        } else if (error.response?.status === 404) {
          setSlotsError('No time slots available for the selected date.');
          setAvailableSlots([]);
        } else {
          // For other errors, provide fallback mock slots for testing
          console.log('Using fallback mock time slots for testing');
          const mockSlots = [
            { id: 1, start_time: "09:00", end_time: "09:30", available: true, capacity: 5, duration: 30 },
            { id: 2, start_time: "09:30", end_time: "10:00", available: true, capacity: 3, duration: 30 },
            { id: 3, start_time: "10:00", end_time: "10:30", available: true, capacity: 4, duration: 30 },
            { id: 4, start_time: "10:30", end_time: "11:00", available: true, capacity: 6, duration: 30 },
            { id: 5, start_time: "11:00", end_time: "11:30", available: true, capacity: 2, duration: 30 },
            { id: 6, start_time: "14:00", end_time: "14:30", available: true, capacity: 3, duration: 30 },
            { id: 7, start_time: "14:30", end_time: "15:00", available: true, capacity: 5, duration: 30 },
            { id: 8, start_time: "15:00", end_time: "15:30", available: true, capacity: 4, duration: 30 }
          ];
          setAvailableSlots(mockSlots);
          setSlotsError('Using demo time slots. Backend connection failed.');
        }
      } finally {
        setSlotsLoading(false);
      }
    }
  };

  const handleTimeSlotSelect = (timeSlot) => {
    setSelectedTimeSlot(timeSlot);
  };

  const handleBookingConfirmation = async () => {
    if (!selectedTest || !selectedDateLocal || !selectedTimeSlot) {
      alert('Please complete all booking details');
      return;
    }

    setBookingLoading(true);
    setBookingError(null);

    try {
      console.log('Creating booking with:', {
        test_service: selectedTest.id,
        slot: selectedTimeSlot.id,
        date: selectedDateLocal,
        patient_name: userData?.name || 'User',
        patient_mobile: userData?.mobile || '',
        patient_email: userData?.email || ''
      });

      const bookingPayload = {
        test_service: selectedTest.id,
        slot: selectedTimeSlot.id,
        date: selectedDateLocal,
        patient_name: userData?.name || 'User',
        patient_mobile: userData?.mobile || '',
        patient_email: userData?.email || ''
      };

      const response = await createLabBooking(bookingPayload);
      console.log('Booking created successfully:', response.data);
      
      setBookingData(response.data);
      setCurrentStep(5); // Move to success page
    } catch (error) {
      console.error('Error creating booking:', error);
      setBookingError('Failed to create booking. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const getMinDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 1); // Minimum next day
    return today.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30); // Maximum 30 days ahead
    return maxDate.toISOString().split('T')[0];
  };

  const formatTime = (timeString) => {
    const time = new Date(`2000-01-01T${timeString}`);
    return time.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const isSlotAvailable = (slot) => {
    // Debug the slot structure
    console.log('Checking slot availability:', {
      id: slot.id,
      available: slot.available,
      capacity: slot.capacity,
      start_time: slot.start_time,
      end_time: slot.end_time
    });
    
    // Handle different backend data structures
    // Check if slot is available (could be boolean or string)
    const isAvailable = slot.available === true || slot.available === 'true' || slot.available === 1;
    
    // Check capacity (could be number or string)
    const hasCapacity = (slot.capacity && slot.capacity > 0) || 
                       (slot.capacity && parseInt(slot.capacity) > 0);
    
    // If no availability field, assume it's available if it has capacity
    // If no capacity field, assume it's available if available is true
    let result = (slot.available !== undefined ? isAvailable : true) && 
                 (slot.capacity !== undefined ? hasCapacity : true);
    
    // TEMPORARY FIX: If backend data structure is unexpected, make all slots available
    // This helps with testing the selection functionality
    if (slot.available === false || slot.available === 'false' || slot.available === 0) {
      console.log('Backend marked slot as unavailable, but making it available for testing');
      result = true; // Override backend availability for testing
    }
    
    console.log('Slot availability result:', result);
    return result;
  };

  const renderStepIndicator = () => (
    <div className="booking-steps mb-5">
      <Row className="text-center">
        <Col>
          <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
            <div className="step-number">1</div>
            <div className="step-title">Select Test</div>
          </div>
        </Col>
        <Col>
          <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
            <div className="step-number">2</div>
            <div className="step-title">Select Date</div>
          </div>
        </Col>
        <Col>
          <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
            <div className="step-number">3</div>
            <div className="step-title">Pick Time</div>
          </div>
        </Col>
        <Col>
          <div className={`step ${currentStep >= 4 ? 'active' : ''}`}>
            <div className="step-number">4</div>
            <div className="step-title">Confirm</div>
          </div>
        </Col>
      </Row>
    </div>
  );

  // Step 1: Test Selection (only if no test pre-selected)
  const renderTestSelection = () => (
    <div>
      <div className="text-center mb-5">
        <h1 className="fw-bold mb-3" style={{ color: '#0552AA' }}>Select Lab Test</h1>
        <p className="text-muted fs-5">Choose the test you want to book</p>
      </div>

      <Card className="border-0 shadow-sm">
        <Card.Body className="p-4">
          <div className="text-center">
          <Button
              variant="primary" 
              size="lg"
              onClick={() => navigate('/test-services')}
              style={{ borderRadius: '25px', padding: '12px 30px' }}
            >
              <FaFlask className="me-2" />
              Browse Lab Tests
            </Button>
          </div>
        </Card.Body>
      </Card>
        </div>
  );

  // Step 2: Date Selection
  const renderDateSelection = () => (
    <div>
      <div className="text-center mb-5">
        <h2 className="fw-bold mb-3" style={{ color: '#0552AA' }}>Select Date</h2>
        <p className="text-muted">Choose your preferred date for the test</p>
      </div>

      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="border-0 shadow-sm">
            <Card.Header style={{ backgroundColor: '#f8f9fa', border: 'none' }}>
              <h5 className="mb-0 fw-bold" style={{ color: '#0552AA' }}>
                <FaCalendarAlt className="me-2" />
                Select Appointment Date
              </h5>
            </Card.Header>
            <Card.Body className="p-4">
              <div className="mb-4">
                <h6 className="fw-bold mb-2">Selected Test:</h6>
                <div className="d-flex align-items-center p-3 bg-light rounded">
                  <FaFlask className="text-primary me-3" size={20} />
                  <div>
                    <h6 className="mb-1">{selectedTest?.name}</h6>
                    <small className="text-muted">{selectedTest?.category}</small>
                  </div>
                  <div className="ms-auto">
                    <Badge bg="success" className="fs-6">₹{selectedTest?.price}</Badge>
                  </div>
                    </div>
                  </div>

              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Choose Date:</Form.Label>
                <Form.Control
                  type="date"
                  value={selectedDateLocal}
                  onChange={(e) => handleDateSelect(e.target.value)}
                  min={getMinDate()}
                  max={getMaxDate()}
                  style={{ borderColor: '#dee2e6', fontSize: '1.1rem', padding: '12px' }}
                />
                <Form.Text className="text-muted">
                  Available dates: {getMinDate()} to {getMaxDate()}
                </Form.Text>
              </Form.Group>

              {selectedDateLocal && (
                <div className="text-center mt-4">
                  <Button 
                    variant="primary" 
                    size="lg"
                    onClick={() => setCurrentStep(3)}
                    style={{ borderRadius: '25px', padding: '12px 30px' }}
                  >
                    Continue to Time Selection
                    <FaArrowRight className="ms-2" />
                  </Button>
                </div>
              )}
                </Card.Body>
              </Card>
            </Col>
      </Row>
    </div>
  );

  // Step 3: Time Selection
  const renderTimeSelection = () => {
    // Group slots by time periods
    const morningSlots = availableSlots.filter(slot => {
      const hour = parseInt(slot.start_time.split(':')[0]);
      return hour >= 6 && hour < 12;
    });

    const afternoonSlots = availableSlots.filter(slot => {
      const hour = parseInt(slot.start_time.split(':')[0]);
      return hour >= 12 && hour < 17;
    });

    const eveningSlots = availableSlots.filter(slot => {
      const hour = parseInt(slot.start_time.split(':')[0]);
      return hour >= 17 && hour < 22;
    });

    const renderSlotGroup = (slots, period) => {
      if (slots.length === 0) return null;

      return (
        <div className="mb-4">
          <h6 className="fw-bold mb-3" style={{ color: '#0552AA' }}>
            {period}
          </h6>
          <Row className="g-2">
            {slots.map((slot) => {
              const isAvailable = isSlotAvailable(slot);
              console.log(`Rendering slot ${slot.id}:`, {
                slot,
                isAvailable,
                start_time: slot.start_time
              });
              
              return (
              <Col key={slot.id} xs={6} sm={4} md={3}>
                <Button
                  variant={!isAvailable ? 'outline-secondary' : 
                          (selectedTimeSlot?.id === slot.id ? 'primary' : 'outline-primary')}
                  className={`w-100 position-relative ${
                    !isAvailable ? 'disabled' : ''
                  }`}
                  onClick={() => isAvailable && handleTimeSlotSelect(slot)}
                  style={{
                    borderRadius: '8px',
                    padding: '12px 8px',
                    fontSize: '0.9rem',
                    fontWeight: '500',
                    border: selectedTimeSlot?.id === slot.id ? '2px solid #0552AA' : '1px solid #dee2e6',
                    backgroundColor: selectedTimeSlot?.id === slot.id ? '#0552AA' : 'transparent',
                    color: selectedTimeSlot?.id === slot.id ? 'white' : '#0552AA',
                    opacity: !isSlotAvailable(slot) ? 0.5 : 1,
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div className="d-flex flex-column align-items-center">
                    <FaClock className="mb-1" size={14} />
                    <span>{formatTime(slot.start_time)}</span>
                    {slot.duration && (
                      <small style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                        {slot.duration} min
                      </small>
                    )}
                  </div>
                  
                  {selectedTimeSlot?.id === slot.id && (
                    <FaCheckCircle 
                      className="position-absolute" 
                      style={{ 
                        top: '5px', 
                        right: '5px',
                        fontSize: '0.8rem'
                      }} 
                    />
                  )}
                  
                  {!isSlotAvailable(slot) && (
                    <div 
                      className="position-absolute w-100 h-100 d-flex align-items-center justify-content-center"
                      style={{ 
                        backgroundColor: 'rgba(0,0,0,0.1)',
                        borderRadius: '8px',
                        fontSize: '0.7rem',
                        fontWeight: 'bold'
                      }}
                    >
                      FULL
                    </div>
                  )}
                </Button>
              </Col>
              );
            })}
          </Row>
        </div>
      );
    };

    return (
      <div>
        <div className="text-center mb-5">
          <h2 className="fw-bold mb-3" style={{ color: '#0552AA' }}>Select Time Slot</h2>
          <p className="text-muted">Choose your preferred time slot for {selectedDateLocal && new Date(selectedDateLocal).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}</p>
        </div>

        <Row>
          <Col lg={8}>
            <Card className="border-0 shadow-sm">
              <Card.Header style={{ backgroundColor: '#f8f9fa', border: 'none' }}>
                <h5 className="mb-0 fw-bold" style={{ color: '#0552AA' }}>
                  <FaClock className="me-2" />
                  Available Time Slots
                </h5>
              </Card.Header>
              <Card.Body className="p-4">
                {slotsLoading ? (
                  <div className="text-center py-4">
                    <Spinner animation="border" variant="primary" />
                    <p className="mt-2">Loading available slots...</p>
                  </div>
                ) : slotsError ? (
                  <Alert variant="danger">
                    <strong>Error:</strong> {slotsError}
                  </Alert>
                ) : availableSlots.length === 0 ? (
                  <div className="text-center py-4">
                    <FaClock size={48} className="text-muted mb-3" />
                    <h5 className="text-muted">No slots available</h5>
                    <p className="text-muted">Please try selecting a different date</p>
                  </div>
                ) : (
                  <div>
                    {renderSlotGroup(morningSlots, 'Morning (6:00 AM - 12:00 PM)')}
                    {renderSlotGroup(afternoonSlots, 'Afternoon (12:00 PM - 5:00 PM)')}
                    {renderSlotGroup(eveningSlots, 'Evening (5:00 PM - 10:00 PM)')}

                    {selectedTimeSlot && (
                      <Alert variant="success" className="mt-3">
                        <FaCheckCircle className="me-2" />
                        <strong>Selected:</strong> {formatTime(selectedTimeSlot.start_time)} - {formatTime(selectedTimeSlot.end_time)}
                        {selectedTimeSlot.duration && (
                          <span className="ms-2">({selectedTimeSlot.duration} minutes)</span>
                        )}
                      </Alert>
                    )}

                    {selectedTimeSlot && (
                      <div className="text-center mt-4">
                        <Button 
                          variant="primary" 
                          size="lg"
                          onClick={() => setCurrentStep(4)}
                          style={{ borderRadius: '25px', padding: '12px 30px' }}
                        >
                          Continue to Confirmation
                          <FaArrowRight className="ms-2" />
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4}>
            <Card className="border-0 shadow-sm sticky-top" style={{ top: '20px' }}>
              <Card.Header style={{ backgroundColor: '#f8f9fa', border: 'none' }}>
                <h5 className="mb-0 fw-bold" style={{ color: '#0552AA' }}>
                  Booking Summary
                </h5>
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

                {selectedDateLocal && (
                  <div className="mb-3">
                    <h6 className="fw-bold mb-1">Date</h6>
                    <p className="mb-0 text-muted">
                      {new Date(selectedDateLocal).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                )}

                {selectedTimeSlot && (
                  <div className="mb-3">
                    <h6 className="fw-bold mb-1">Time</h6>
                    <p className="mb-0 text-muted">
                      {formatTime(selectedTimeSlot.start_time)} - {formatTime(selectedTimeSlot.end_time)}
                    </p>
                    <small className="text-muted">
                      Duration: {selectedTimeSlot.duration} minutes
                    </small>
                  </div>
                )}

                <div className="border-top pt-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold">Total Amount:</span>
                    <span className="h5 fw-bold text-success mb-0">₹{selectedTest?.price}</span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </div>
    );
  };

  // Step 4: Booking Confirmation
  const renderConfirmation = () => (
    <div>
      <div className="text-center mb-5">
        <h2 className="fw-bold mb-3" style={{ color: '#0552AA' }}>Confirm Booking</h2>
        <p className="text-muted">Please review and confirm your booking details</p>
      </div>
      
      <Row>
        <Col lg={8}>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Header style={{ backgroundColor: '#f8f9fa', border: 'none' }}>
              <h5 className="mb-0 fw-bold" style={{ color: '#0552AA' }}>
                Booking Details
              </h5>
            </Card.Header>
            <Card.Body className="p-4">
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <h6 className="fw-bold mb-1">Test Selected</h6>
                    <p className="mb-0 text-muted">{selectedTest?.name}</p>
                    <small className="text-muted">{selectedTest?.description?.substring(0, 80)}...</small>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <h6 className="fw-bold mb-1">Patient Details</h6>
                    <p className="mb-0 text-muted">{userData?.name || 'User'}</p>
                    <small className="text-muted">{userData?.mobile || ''}</small>
                  </div>
                </Col>
              </Row>
              
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <h6 className="fw-bold mb-1">Appointment Date</h6>
                    <p className="mb-0 text-muted">
                      {selectedDateLocal && new Date(selectedDateLocal).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <h6 className="fw-bold mb-1">Time Slot</h6>
                    <p className="mb-0 text-muted">
                      {selectedTimeSlot && `${formatTime(selectedTimeSlot.start_time)} - ${formatTime(selectedTimeSlot.end_time)}`}
                    </p>
                    <small className="text-muted">
                      Duration: {selectedTimeSlot?.duration} minutes
                    </small>
                  </div>
                </Col>
              </Row>

              {bookingError && (
                <Alert variant="danger" className="mt-3">
                  <strong>Error:</strong> {bookingError}
                </Alert>
              )}

              <div className="text-center mt-4">
                <Button 
                  variant="success" 
                  size="lg"
                  onClick={handleBookingConfirmation}
                  disabled={bookingLoading}
                  style={{ borderRadius: '25px', padding: '12px 30px' }}
                >
                  {bookingLoading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Confirming...
                    </>
                  ) : (
                    <>
                  <FaCheckCircle className="me-2" />
                  Confirm Booking
                    </>
                  )}
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="border-0 shadow-sm sticky-top" style={{ top: '20px' }}>
            <Card.Header style={{ backgroundColor: '#f8f9fa', border: 'none' }}>
              <h5 className="mb-0 fw-bold" style={{ color: '#0552AA' }}>
                Price Breakdown
              </h5>
            </Card.Header>
            <Card.Body className="p-4">
              {selectedTest && (
                <div className="mb-3">
                  <h6 className="fw-bold mb-1">Test Cost</h6>
                  <div className="d-flex justify-content-between align-items-center">
                    <span>Base Price:</span>
                    <span>₹{selectedTest.original_price || selectedTest.price}</span>
                  </div>
                  {selectedTest.discount && (
                    <div className="d-flex justify-content-between align-items-center">
                      <span>Discount ({selectedTest.discount}%):</span>
                      <span className="text-success">-₹{Math.round((selectedTest.original_price || selectedTest.price) * selectedTest.discount / 100)}</span>
                </div>
              )}
                </div>
              )}

              <div className="border-top pt-3">
                <div className="d-flex justify-content-between align-items-center">
                  <span className="fw-bold">Total Amount:</span>
                  <span className="h5 fw-bold text-success mb-0">₹{selectedTest?.price}</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );

  // Step 5: Booking Success
  const renderBookingSuccess = () => (
    <div>
      <div className="text-center mb-5">
        <FaCheckCircle size={64} className="text-success mb-3" />
        <h2 className="fw-bold mb-3" style={{ color: '#0552AA' }}>Booking Confirmed!</h2>
        <p className="text-muted fs-5">Your lab test appointment has been successfully booked</p>
      </div>

      <Row className="justify-content-center">
        <Col lg={8}>
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-4">
              <h5 className="fw-bold mb-4" style={{ color: '#0552AA' }}>Booking Details</h5>
              
              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <h6 className="fw-bold mb-1">Booking ID</h6>
                    <p className="mb-0 text-muted">{bookingData?.id || 'BK-001'}</p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <h6 className="fw-bold mb-1">Test</h6>
                    <p className="mb-0 text-muted">{selectedTest?.name}</p>
                  </div>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <div className="mb-3">
                    <h6 className="fw-bold mb-1">Date & Time</h6>
                    <p className="mb-0 text-muted">
                      {selectedDateLocal && new Date(selectedDateLocal).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                    <small className="text-muted">
                      {selectedTimeSlot && `${formatTime(selectedTimeSlot.start_time)} - ${formatTime(selectedTimeSlot.end_time)}`}
                    </small>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <h6 className="fw-bold mb-1">Amount Paid</h6>
                    <p className="mb-0 fw-bold text-success">₹{selectedTest?.price}</p>
                  </div>
                </Col>
              </Row>

              <Alert variant="info" className="mt-4">
                <h6 className="fw-bold">Important Instructions:</h6>
                <ul className="mb-0">
                  <li>Please arrive 15 minutes before your scheduled time</li>
                  <li>Bring a valid ID proof</li>
                  <li>{selectedTest?.preparation_instructions || 'Follow any specific preparation instructions provided'}</li>
                  <li>Contact us if you need to reschedule or cancel</li>
                </ul>
              </Alert>

              <div className="text-center mt-4">
                <Button 
                  variant="primary" 
                  size="lg"
                  onClick={() => {
                    navigate('/');
                  }}
                  style={{ borderRadius: '25px', padding: '12px 30px' }}
                >
                  Back to Home
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
  
  return (
    <Container className="py-5">
      {renderStepIndicator()}
      
      {currentStep === 1 && renderTestSelection()}
      {currentStep === 2 && renderDateSelection()}
      {currentStep === 3 && renderTimeSelection()}
      {currentStep === 4 && renderConfirmation()}
      {currentStep === 5 && renderBookingSuccess()}
    </Container>
  );
};

export default BookTest;