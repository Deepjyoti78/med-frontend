import React, { useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Spinner } from 'react-bootstrap';
import { useLab } from '../context/LabContext';
import { FaPercent, FaClock, FaMapMarkerAlt } from 'react-icons/fa';
import './LabTestOffers.css';

const LabTestOffers = () => {
  const { offers, loading, fetchLabOffers } = useLab();

  useEffect(() => {
    fetchLabOffers();
  }, [fetchLabOffers]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-2">Loading offers...</p>
      </div>
    );
  }

  if (!offers || offers.length === 0) {
    return null;
  }

  return (
    <Container className="my-5">
      <div className="text-center mb-4">
        <h2 className="fw-bold" style={{ color: '#0552AA' }}>Lab Test Offers</h2>
        <p className="text-muted">Save on your health checkups with our exclusive offers</p>
      </div>

      <Row className="g-4">
        {offers.map((offer) => (
          <Col key={offer.id} xs={12} md={6} lg={4}>
            <Card 
              className="h-100 shadow-sm border-0 offer-card"
              style={{ 
                borderRadius: '15px',
                overflow: 'hidden',
                transition: 'transform 0.3s ease, box-shadow 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 10px 25px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
              }}
            >
              {offer.image && (
                <div style={{ height: '200px', overflow: 'hidden' }}>
                  <Card.Img 
                    variant="top" 
                    src={offer.image} 
                    style={{ 
                      height: '100%', 
                      objectFit: 'cover',
                      width: '100%'
                    }} 
                  />
                </div>
              )}
              
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <Badge 
                    bg="success" 
                    className="px-3 py-2"
                    style={{ fontSize: '0.9rem', borderRadius: '20px' }}
                  >
                    <FaPercent className="me-1" />
                    {offer.discount_percentage || offer.discount}% OFF
                  </Badge>
                  
                  {offer.valid_until && (
                    <small className="text-muted d-flex align-items-center">
                      <FaClock className="me-1" />
                      Valid until {new Date(offer.valid_until).toLocaleDateString()}
                    </small>
                  )}
                </div>

                <Card.Title className="h5 fw-bold mb-3" style={{ color: '#0552AA' }}>
                  {offer.title || offer.name}
                </Card.Title>

                <Card.Text className="text-muted mb-3">
                  {offer.description}
                </Card.Text>

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <span className="h5 fw-bold text-success">
                      ₹{offer.discounted_price || offer.price}
                    </span>
                    {offer.original_price && (
                      <span className="text-muted text-decoration-line-through ms-2">
                        ₹{offer.original_price}
                      </span>
                    )}
                  </div>
                  
                  {offer.savings && (
                    <Badge bg="warning" text="dark">
                      Save ₹{offer.savings}
                    </Badge>
                  )}
                </div>

                {offer.lab_name && (
                  <div className="d-flex align-items-center text-muted mb-3">
                    <FaMapMarkerAlt className="me-2" />
                    <small>{offer.lab_name}</small>
                  </div>
                )}

                {offer.tests_included && (
                  <div className="mb-3">
                    <small className="text-muted d-block mb-1">Tests included:</small>
                    <div className="d-flex flex-wrap gap-1">
                      {offer.tests_included.map((test, index) => (
                        <Badge key={index} bg="light" text="dark" className="px-2 py-1">
                          {test}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <button 
                  className="btn w-100"
                  style={{
                    backgroundColor: '#0552AA',
                    color: 'white',
                    border: 'none',
                    borderRadius: '25px',
                    padding: '10px 20px',
                    fontWeight: '600',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#044089';
                    e.target.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#0552AA';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  Book Now
                </button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
};

export default LabTestOffers;
