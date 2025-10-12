import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Button, Spinner, Alert, Form, InputGroup } from 'react-bootstrap';
import { FaSearch, FaClock, FaFlask, FaArrowRight, FaCalendarAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { getFeaturedLabTests, getLabServices } from '../context/ApiService';
import { useUser } from '../context/UserContext';
import '../components/LabTestOffers.css';

const TestServices = () => {
  const navigate = useNavigate();
  const { isLoggedIn } = useUser();
  
  // State for API data
  const [featuredTests, setFeaturedTests] = useState([]);
  const [allTests, setAllTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [connectionError, setConnectionError] = useState(null);
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [activeTab, setActiveTab] = useState('featured'); // 'featured' or 'all'
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [filteredTests, setFilteredTests] = useState([]);

  // Fallback mock data for when backend is not available
  const fallbackFeaturedTests = [
    {
      id: 1,
      name: "Complete Blood Count (CBC)",
      description: "A comprehensive blood test that measures different components of blood including red blood cells, white blood cells, and platelets.",
      price: 299,
      original_price: 399,
      discount: 25,
      category: "Blood Test",
      duration: "15-20 minutes",
      preparation_instructions: "No special preparation required. Fasting not necessary.",
      image_url: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop"
    },
    {
      id: 2,
      name: "Lipid Profile",
      description: "Measures cholesterol levels and other fats in your blood to assess heart disease risk.",
      price: 450,
      original_price: 600,
      discount: 25,
      category: "Blood Test",
      duration: "15-20 minutes",
      preparation_instructions: "12-hour fasting required before the test.",
      image_url: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=400&h=300&fit=crop"
    },
    {
      id: 3,
      name: "Thyroid Function Test",
      description: "Evaluates thyroid gland function by measuring TSH, T3, and T4 levels.",
      price: 650,
      original_price: 800,
      discount: 19,
      category: "Blood Test",
      duration: "15-20 minutes",
      preparation_instructions: "No special preparation required.",
      image_url: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=300&fit=crop"
    }
  ];

  // Test API connection with comprehensive debugging
  const testBackendConnection = async () => {
    console.log('🔍 Testing backend connection...');
    
    try {
      // Test 1: Public endpoint (no auth needed)
      console.log('📡 Testing featured tests endpoint...');
      const response1 = await fetch('http://localhost:9005/api/labs/featured/');
      console.log('✅ Featured tests status:', response1.status);
      console.log('📊 Featured tests headers:', Object.fromEntries(response1.headers.entries()));
      
      if (!response1.ok) {
        throw new Error(`Featured tests failed: ${response1.status} ${response1.statusText}`);
      }
      
      const data1 = await response1.json();
      console.log('📋 Featured tests data:', data1);
      console.log('📈 Featured tests count:', data1?.length || 0);
      
      // Test 2: Authenticated endpoint
      const token = localStorage.getItem('Access');
      console.log('🔑 Token check:', token ? 'Present' : 'Missing');
      console.log('🔑 Token preview:', token ? token.substring(0, 20) + '...' : 'No token');
      
      if (token) {
        console.log('📡 Testing services endpoint...');
        const response2 = await fetch('http://localhost:9005/api/labs/services/', {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        console.log('✅ Services status:', response2.status);
        console.log('📊 Services headers:', Object.fromEntries(response2.headers.entries()));
        
        if (response2.ok) {
          const data2 = await response2.json();
          console.log('📋 Services data:', data2);
          console.log('📈 Services count:', data2?.length || 0);
        } else {
          const errorText = await response2.text();
          console.error('❌ Services error:', response2.status, response2.statusText);
          console.error('❌ Services error details:', errorText);
          throw new Error(`Services failed: ${response2.status} ${response2.statusText} - ${errorText}`);
        }
      } else {
        console.log('⚠️ No token found - skipping authenticated endpoint test');
      }
      
      console.log('🎉 Backend connection test PASSED!');
      setIsBackendConnected(true);
      return data1;
      
    } catch (error) {
      console.error('❌ Backend connection test FAILED:', error);
      console.error('❌ Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      setIsBackendConnected(false);
      throw error;
    }
  };

  // Fetch featured tests (no auth required)
  const fetchFeaturedTests = async () => {
    try {
      console.log('📡 Fetching featured lab tests from backend...');
      const response = await getFeaturedLabTests();
      console.log('✅ Featured tests response:', response.data);
      console.log('📈 Featured tests count:', response.data?.length || 0);
      setFeaturedTests(response.data);
      setIsBackendConnected(true); // Mark as connected since API call succeeded
      return response.data; // Return data for success
    } catch (error) {
      console.error('❌ Error fetching featured tests:', error);
      console.error('❌ Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      
      // Don't use fallback data - show the real error
      setFeaturedTests([]);
      setIsBackendConnected(false); // Mark as not connected
      throw error; // Re-throw to be handled by the calling function
    }
  };

  // Fetch all lab tests (auth required)
  const fetchAllTests = async () => {
    if (!isLoggedIn) {
      console.log('User not logged in, skipping all tests fetch');
      setError('Please log in to view all lab tests');
      return;
    }

    // Check if we have a valid token
    const token = localStorage.getItem('Access');
    if (!token) {
      console.log('No access token found, skipping all tests fetch');
      setError('Authentication required. Please log in again.');
      return;
    }

    try {
      console.log('Fetching all lab tests from backend...');
      console.log('Using token:', token ? 'Token exists' : 'No token');
      console.log('Token value:', token ? token.substring(0, 20) + '...' : 'No token');
      const response = await getLabServices();
      console.log('All tests response:', response.data);
      console.log('All tests count:', response.data?.length || 0);
      setAllTests(response.data);
      setError(null); // Clear any previous errors
    } catch (error) {
      console.error('Error fetching all tests:', error);
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      });
      
      if (error.response?.status === 401) {
        setError('Authentication expired. Please log in again.');
      } else if (error.response?.status === 403) {
        setError('Access denied. Please check your permissions.');
      } else {
        setError('Failed to load all lab tests. Please try again.');
      }
    }
  };

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      setConnectionError(null);
      
      try {
        // Test backend connection first
        console.log('🔍 Testing backend connection...');
        await testBackendConnection();
        console.log('🎉 Backend connection successful!');
        
        // Always try to fetch featured tests (public endpoint)
        await fetchFeaturedTests();
        
        // Only fetch all tests if user is logged in
        if (isLoggedIn) {
          try {
            await fetchAllTests();
          } catch (allTestsError) {
            console.error('❌ Error fetching all tests:', allTestsError);
            // Don't set a global error, let fetchAllTests handle its own error state
          }
        }
      } catch (connectionError) {
        console.error('❌ Backend connection failed:', connectionError);
        setConnectionError(`Cannot connect to backend: ${connectionError.message}`);
        setIsBackendConnected(false);
        
        // Show specific error instead of fallback data
        setError(`Backend connection failed: ${connectionError.message}. Please check if the backend is running on http://localhost:9005`);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isLoggedIn]);

  // Filter tests based on search and category
  useEffect(() => {
    const currentTests = activeTab === 'featured' ? featuredTests : allTests;
    let filtered = currentTests;

    if (searchTerm) {
      filtered = filtered.filter(test =>
        test.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        test.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        test.category?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(test => test.category === selectedCategory);
    }

    setFilteredTests(filtered);
  }, [searchTerm, selectedCategory, featuredTests, allTests, activeTab]);

  const handleBookTest = (test) => {
    // Navigate to booking page with test data
    navigate('/book-test', { state: { selectedTest: test } });
  };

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

  const getDefaultTestImage = (category) => {
    const defaultImages = {
      'Blood Test': 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop&auto=format',
      'Urine Test': 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=300&fit=crop&auto=format',
      'X-Ray': 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400&h=300&fit=crop&auto=format',
      'MRI': 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=400&h=300&fit=crop&auto=format',
      'CT Scan': 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400&h=300&fit=crop&auto=format',
      'ECG': 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop&auto=format',
      'Ultrasound': 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=300&fit=crop&auto=format',
      'Thyroid': 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop&auto=format',
      'Diabetes': 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=300&fit=crop&auto=format',
      'General': 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop&auto=format'
    };
    return defaultImages[category] || defaultImages['General'];
  };

  // Get unique categories from current tests
  const currentTests = activeTab === 'featured' ? featuredTests : allTests;
  const categories = [...new Set(currentTests.map(test => test.category).filter(Boolean))];

  if (loading) {
    return (
      <Container className="py-5">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Loading lab tests...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <div className="text-center mb-5">
        <h1 className="fw-bold mb-3" style={{ color: '#0552AA' }}>Lab Test Services</h1>
        <p className="text-muted fs-5">Comprehensive health checkups and diagnostic tests</p>
        
        
        {/* Featured vs All Tests Toggle */}
        <div className="mt-3">
          <div className="btn-group" role="group">
            <Button
              variant={activeTab === 'featured' ? 'primary' : 'outline-primary'}
              onClick={() => setActiveTab('featured')}
              size="sm"
              className="rounded-start"
            >
              Featured Tests ({featuredTests.length})
            </Button>
            <Button
              variant={activeTab === 'all' ? 'primary' : 'outline-primary'}
              onClick={() => {
                if (!isLoggedIn) {
                  setError('Please log in to view all lab tests');
                  return;
                }
                setActiveTab('all');
                if (allTests.length === 0) {
                  fetchAllTests();
                }
              }}
              size="sm"
              className="rounded-end"
              disabled={!isLoggedIn}
            >
              All Tests {!isLoggedIn && '(Login Required)'}
            </Button>
          </div>
        </div>
      </div>


      {/* Search and Filter Section */}
      <Row className="mb-4">
        <Col xs={12} md={8}>
          <InputGroup className="mb-3">
            <InputGroup.Text style={{ backgroundColor: '#f8f9fa', borderColor: '#dee2e6' }}>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search for tests, categories, or keywords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ borderColor: '#dee2e6' }}
            />
          </InputGroup>
        </Col>
        <Col xs={12} md={4}>
          <Form.Select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{ borderColor: '#dee2e6' }}
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {/* Category Filter Pills */}
      <div className="mb-4">
        <div className="d-flex flex-wrap gap-2">
          <Button
            variant={selectedCategory === '' ? 'primary' : 'outline-primary'}
            size="sm"
            onClick={() => setSelectedCategory('')}
            className="rounded-pill"
          >
            All Tests
          </Button>
          {categories.map(category => (
            <Button
              key={category}
              variant={selectedCategory === category ? 'primary' : 'outline-primary'}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className="rounded-pill"
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Tests Grid */}
      <Row className="g-4">
        {filteredTests.length === 0 ? (
          <Col xs={12}>
            <div className="text-center py-5">
              <FaFlask size={48} className="text-muted mb-3" />
              <h4 className="text-muted">No tests found</h4>
              <p className="text-muted">
                {activeTab === 'all' && !isLoggedIn 
                  ? 'Please log in to view all lab tests'
                  : 'Try adjusting your search or filter criteria'
                }
              </p>
            </div>
          </Col>
        ) : (
          filteredTests.map((test) => (
            <Col key={test.id} xs={12} md={6} lg={4}>
              <Card 
                className="h-100 shadow-sm border-0 test-card"
                style={{ 
                  borderRadius: '15px',
                  overflow: 'hidden',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  cursor: 'pointer'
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
                <div style={{ height: '200px', overflow: 'hidden', backgroundColor: '#f8f9fa' }}>
                  <Card.Img 
                    variant="top" 
                    src={test.image_url || getDefaultTestImage(test.category)} 
                    style={{ 
                      height: '100%', 
                      objectFit: 'cover',
                      width: '100%'
                    }}
                    onError={(e) => {
                      e.target.src = getDefaultTestImage(test.category);
                    }}
                  />
                </div>
                
                <Card.Body className="p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <Badge 
                      style={{ 
                        backgroundColor: getCategoryColor(test.category),
                        color: 'white',
                        fontSize: '0.8rem',
                        padding: '5px 12px',
                        borderRadius: '15px'
                      }}
                    >
                      {test.category || 'General'}
                    </Badge>
                    
                    {test.duration && (
                      <small className="text-muted d-flex align-items-center">
                        <FaClock className="me-1" />
                        {test.duration}
                      </small>
                    )}
                  </div>

                  <Card.Title className="h5 fw-bold mb-3" style={{ color: '#0552AA' }}>
                    {test.name}
                  </Card.Title>

                  <Card.Text className="text-muted mb-3" style={{ fontSize: '0.9rem' }}>
                    {test.description?.length > 100 
                      ? `${test.description.substring(0, 100)}...` 
                      : test.description
                    }
                  </Card.Text>

                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <span className="h5 fw-bold text-success">
                        ₹{test.price}
                      </span>
                      {test.original_price && test.original_price > test.price && (
                        <>
                          <span className="text-muted text-decoration-line-through ms-2">
                            ₹{test.original_price}
                          </span>
                          <Badge bg="success" className="ms-2">
                            {test.discount}% OFF
                          </Badge>
                        </>
                      )}
                    </div>
                  </div>

                  {test.preparation_instructions && (
                    <div className="mb-3">
                      <small className="text-muted d-block mb-1">Preparation:</small>
                      <small className="text-muted">
                        {test.preparation_instructions.length > 60 
                          ? `${test.preparation_instructions.substring(0, 60)}...` 
                          : test.preparation_instructions
                        }
                      </small>
                    </div>
                  )}

                  <Button 
                    variant="primary" 
                    className="w-100 d-flex align-items-center justify-content-center"
                    style={{ borderRadius: '25px' }}
                    onClick={() => handleBookTest(test)}
                  >
                    <FaCalendarAlt className="me-2" />
                    Book Test
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          ))
        )}
      </Row>
    </Container>
  );
};

export default TestServices;