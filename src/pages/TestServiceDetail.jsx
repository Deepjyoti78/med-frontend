import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Button, Spinner, Alert, ListGroup } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { useLab } from '../context/LabContext';
import { FaClock, FaFlask, FaArrowLeft, FaCheck, FaExclamationTriangle, FaCalendarAlt } from 'react-icons/fa';

const TestServiceDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getTestById, loading, error } = useLab();
  const [test, setTest] = useState(null);

  useEffect(() => {
    const fetchTestDetails = async () => {
      try {
        const testData = await getTestById(id);
        setTest(testData);
      } catch (err) {
        console.error('Error fetching test details:', err);
        // If API fails, try to find test in the labTests from context
        // This will be handled by the parent component or context
      }
    };

    if (id) {
      fetchTestDetails();
    }
  }, [id, getTestById]);

  const getCategoryColor = (category) => {
    const colors = {
      'Blood Test': '#e74c3c',
      'Urine Test': '#3498db',
      'X-Ray': '#f39c12',
      'MRI': '#9b59b6',
      'CT Scan': '#1abc9c',
      'ECG': '#e67e22',
      'Ultrasound': '#34495e',
      'Other': '#95a5a6'
    };
    return colors[category] || '#0552AA';
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading test details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Container className="py-5">
        <Alert variant="danger">
          <Alert.Heading>Error!</Alert.Heading>
          <p>{error}</p>
          <Button variant="outline-danger" onClick={() => navigate('/test-services')}>
            Back to Tests
          </Button>
        </Alert>
      </Container>
    );
  }

  if (!test) {
    return (
      <Container className="py-5">
        <Alert variant="warning">
          <Alert.Heading>Test Not Found</Alert.Heading>
          <p>The requested test service could not be found.</p>
          <Button variant="outline-warning" onClick={() => navigate('/test-services')}>
            Back to Tests
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      {/* Back Button */}
      <Button 
        variant="outline-secondary" 
        onClick={() => navigate('/test-services')}
        className="mb-4"
      >
        <FaArrowLeft className="me-2" />
        Back to Tests
      </Button>

      <Row>
        {/* Test Image and Basic Info */}
        <Col lg={6} className="mb-4">
          {test.image && (
            <Card className="border-0 shadow-sm mb-4">
              <Card.Img 
                variant="top" 
                src={test.image} 
                style={{ 
                  height: '400px', 
                  objectFit: 'cover',
                  borderRadius: '15px 15px 0 0'
                }} 
              />
            </Card>
          )}
          
          <Card className="border-0 shadow-sm">
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <Badge 
                  style={{ 
                    backgroundColor: getCategoryColor(test.category),
                    color: 'white',
                    fontSize: '1rem',
                    padding: '8px 16px',
                    borderRadius: '20px'
                  }}
                >
                  {test.category || 'General'}
                </Badge>
                
                {test.duration && (
                  <div className="d-flex align-items-center text-muted">
                    <FaClock className="me-2" />
                    <span>{test.duration}</span>
                  </div>
                )}
              </div>

              <h1 className="fw-bold mb-3" style={{ color: '#0552AA' }}>
                {test.name}
              </h1>

              <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                  <span className="h3 fw-bold text-success">
                    ₹{test.price}
                  </span>
                  {test.original_price && test.original_price > test.price && (
                    <span className="text-muted text-decoration-line-through ms-3">
                      ₹{test.original_price}
                    </span>
                  )}
                </div>
                
                {test.discount && (
                  <Badge bg="success" className="px-3 py-2">
                    {test.discount}% OFF
                  </Badge>
                )}
              </div>

              <Button 
                variant="primary" 
                size="lg" 
                className="w-100 mb-3"
                onClick={() => navigate('/book-test', { state: { selectedTest: test } })}
                style={{ borderRadius: '25px' }}
              >
                <FaCalendarAlt className="me-2" />
                Book This Test
              </Button>
            </Card.Body>
          </Card>
        </Col>

        {/* Test Details */}
        <Col lg={6}>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Header style={{ backgroundColor: '#f8f9fa', border: 'none' }}>
              <h5 className="mb-0 fw-bold" style={{ color: '#0552AA' }}>
                <FaFlask className="me-2" />
                Test Description
              </h5>
            </Card.Header>
            <Card.Body className="p-4">
              <p className="mb-0">{test.description}</p>
            </Card.Body>
          </Card>

          {/* Preparation Instructions */}
          {test.preparation_instructions && (
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header style={{ backgroundColor: '#f8f9fa', border: 'none' }}>
                <h5 className="mb-0 fw-bold" style={{ color: '#0552AA' }}>
                  <FaExclamationTriangle className="me-2" />
                  Preparation Instructions
                </h5>
              </Card.Header>
              <Card.Body className="p-4">
                <p className="mb-0">{test.preparation_instructions}</p>
              </Card.Body>
            </Card>
          )}

          {/* What's Included */}
          {test.whats_included && test.whats_included.length > 0 && (
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header style={{ backgroundColor: '#f8f9fa', border: 'none' }}>
                <h5 className="mb-0 fw-bold" style={{ color: '#0552AA' }}>
                  <FaCheck className="me-2" />
                  What's Included
                </h5>
              </Card.Header>
              <Card.Body className="p-4">
                <ListGroup variant="flush">
                  {test.whats_included.map((item, index) => (
                    <ListGroup.Item key={index} className="border-0 px-0">
                      <FaCheck className="text-success me-2" />
                      {item}
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Card.Body>
            </Card>
          )}

          {/* Test Parameters */}
          {test.parameters && test.parameters.length > 0 && (
            <Card className="border-0 shadow-sm mb-4">
              <Card.Header style={{ backgroundColor: '#f8f9fa', border: 'none' }}>
                <h5 className="mb-0 fw-bold" style={{ color: '#0552AA' }}>
                  Test Parameters
                </h5>
              </Card.Header>
              <Card.Body className="p-4">
                <ListGroup variant="flush">
                  {test.parameters.map((param, index) => (
                    <ListGroup.Item key={index} className="border-0 px-0 d-flex justify-content-between">
                      <span>{param.name}</span>
                      <Badge bg="light" text="dark">{param.normal_range}</Badge>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Card.Body>
            </Card>
          )}

          {/* Additional Information */}
          {test.additional_info && (
            <Card className="border-0 shadow-sm">
              <Card.Header style={{ backgroundColor: '#f8f9fa', border: 'none' }}>
                <h5 className="mb-0 fw-bold" style={{ color: '#0552AA' }}>
                  Additional Information
                </h5>
              </Card.Header>
              <Card.Body className="p-4">
                <p className="mb-0">{test.additional_info}</p>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default TestServiceDetail;
