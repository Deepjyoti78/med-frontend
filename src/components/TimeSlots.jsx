import React, { useState, useEffect } from 'react';
import { Row, Col, Button, Spinner, Alert } from 'react-bootstrap';
import { FaClock, FaCheck } from 'react-icons/fa';
import { useLab } from '../context/LabContext';

const TimeSlots = ({ labId, testId, selectedDate, onTimeSlotSelect, selectedTimeSlot }) => {
  const { timeSlots, loading, error, fetchTimeSlots } = useLab();
  const [selectedSlot, setSelectedSlot] = useState(selectedTimeSlot);

  useEffect(() => {
    if (labId && testId && selectedDate) {
      fetchTimeSlots(labId, testId, selectedDate);
    }
  }, [labId, testId, selectedDate, fetchTimeSlots]);

  useEffect(() => {
    setSelectedSlot(selectedTimeSlot);
  }, [selectedTimeSlot]);

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    if (onTimeSlotSelect) {
      onTimeSlotSelect(slot);
    }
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
    return slot.available && slot.capacity > 0;
  };

  const getSlotVariant = (slot) => {
    if (!isSlotAvailable(slot)) {
      return 'outline-secondary';
    }
    if (selectedSlot && selectedSlot.id === slot.id) {
      return 'primary';
    }
    return 'outline-primary';
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <Spinner animation="border" variant="primary" size="sm" />
        <p className="mt-2 mb-0">Loading available time slots...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger">
        <Alert.Heading>Error Loading Time Slots</Alert.Heading>
        <p>{error}</p>
      </Alert>
    );
  }

  if (!timeSlots || timeSlots.length === 0) {
    return (
      <Alert variant="info">
        <FaClock className="me-2" />
        No time slots available for the selected date. Please choose another date.
      </Alert>
    );
  }

  // Group slots by time periods
  const morningSlots = timeSlots.filter(slot => {
    const hour = parseInt(slot.start_time.split(':')[0]);
    return hour >= 6 && hour < 12;
  });

  const afternoonSlots = timeSlots.filter(slot => {
    const hour = parseInt(slot.start_time.split(':')[0]);
    return hour >= 12 && hour < 17;
  });

  const eveningSlots = timeSlots.filter(slot => {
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
          {slots.map((slot) => (
            <Col key={slot.id} xs={6} sm={4} md={3}>
              <Button
                variant={getSlotVariant(slot)}
                className={`w-100 position-relative ${
                  !isSlotAvailable(slot) ? 'disabled' : ''
                }`}
                onClick={() => isSlotAvailable(slot) && handleSlotSelect(slot)}
                style={{
                  borderRadius: '8px',
                  padding: '10px 8px',
                  fontSize: '0.85rem',
                  fontWeight: '500',
                  border: selectedSlot && selectedSlot.id === slot.id ? '2px solid #0552AA' : '1px solid #dee2e6',
                  backgroundColor: selectedSlot && selectedSlot.id === slot.id ? '#0552AA' : 'transparent',
                  color: selectedSlot && selectedSlot.id === slot.id ? 'white' : '#0552AA',
                  opacity: !isSlotAvailable(slot) ? 0.5 : 1,
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  if (isSlotAvailable(slot)) {
                    e.target.style.backgroundColor = selectedSlot && selectedSlot.id === slot.id ? '#044089' : '#f8f9fa';
                    e.target.style.borderColor = '#0552AA';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isSlotAvailable(slot)) {
                    e.target.style.backgroundColor = selectedSlot && selectedSlot.id === slot.id ? '#0552AA' : 'transparent';
                    e.target.style.borderColor = selectedSlot && selectedSlot.id === slot.id ? '#0552AA' : '#dee2e6';
                  }
                }}
              >
                <div className="d-flex flex-column align-items-center">
                  <FaClock className="mb-1" size={12} />
                  <span>{formatTime(slot.start_time)}</span>
                  {slot.duration && (
                    <small style={{ fontSize: '0.7rem', opacity: 0.8 }}>
                      {slot.duration} min
                    </small>
                  )}
                </div>
                
                {selectedSlot && selectedSlot.id === slot.id && (
                  <FaCheck 
                    className="position-absolute" 
                    style={{ 
                      top: '5px', 
                      right: '5px',
                      fontSize: '0.7rem'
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
          ))}
        </Row>
      </div>
    );
  };

  return (
    <div>
      <div className="d-flex align-items-center mb-4">
        <FaClock className="me-2" style={{ color: '#0552AA' }} />
        <h5 className="mb-0 fw-bold" style={{ color: '#0552AA' }}>
          Available Time Slots
        </h5>
      </div>

      {renderSlotGroup(morningSlots, 'Morning (6:00 AM - 12:00 PM)')}
      {renderSlotGroup(afternoonSlots, 'Afternoon (12:00 PM - 5:00 PM)')}
      {renderSlotGroup(eveningSlots, 'Evening (5:00 PM - 10:00 PM)')}

      {selectedSlot && (
        <Alert variant="success" className="mt-3">
          <FaCheck className="me-2" />
          <strong>Selected:</strong> {formatTime(selectedSlot.start_time)} - {formatTime(selectedSlot.end_time)}
          {selectedSlot.duration && (
            <span className="ms-2">({selectedSlot.duration} minutes)</span>
          )}
        </Alert>
      )}
    </div>
  );
};

export default TimeSlots;
