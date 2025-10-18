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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [connectionError, setConnectionError] = useState(null);
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [activeTab, setActiveTab] = useState('featured'); // 'featured' or 'all'
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [filteredTests, setFilteredTests] = useState([]);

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
      
      // Handle different data structures
      let testsArray = [];
      if (Array.isArray(data1)) {
        testsArray = data1;
      } else if (data1 && Array.isArray(data1.results)) {
        testsArray = data1.results;
      } else if (data1 && Array.isArray(data1.data)) {
        testsArray = data1.data;
      }
      
      console.log('📈 Featured tests count:', testsArray.length);
      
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
          
          // Handle different data structures
          let servicesArray = [];
          if (Array.isArray(data2)) {
            servicesArray = data2;
          } else if (data2 && Array.isArray(data2.results)) {
            servicesArray = data2.results;
          } else if (data2 && Array.isArray(data2.data)) {
            servicesArray = data2.data;
          }
          
          console.log('📈 Services count:', servicesArray.length);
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
      
      // Handle different data structures
      let testsData = [];
      if (Array.isArray(response.data)) {
        testsData = response.data;
      } else if (response.data && Array.isArray(response.data.results)) {
        testsData = response.data.results;
      } else if (response.data && Array.isArray(response.data.data)) {
        testsData = response.data.data;
      }
      
      console.log('📈 Featured tests count:', testsData.length);
      
      // If no tests found, provide some sample data for demonstration
      if (testsData.length === 0) {
        console.log('📋 No tests found in backend, providing sample data');
        const sampleTests = [
          {
            id: 1,
            name: "Complete Blood Count (CBC)",
            description: "A comprehensive blood test to check overall health",
            price: 299,
            duration: "Same day",
            category: "Blood Tests",
            image: "/Img/healthImg.png"
          },
          {
            id: 2,
            name: "Lipid Profile",
            description: "Cholesterol and triglyceride levels assessment",
            price: 399,
            duration: "Same day",
            category: "Heart Health",
            image: "/Img/healthImg1.png"
          },
          {
            id: 3,
            name: "Thyroid Function Test",
            description: "Comprehensive thyroid hormone analysis",
            price: 599,
            duration: "Same day",
            category: "Hormone Tests",
            image: "/Img/healthImg.png"
          }
        ];
        setFeaturedTests(sampleTests);
        setIsBackendConnected(true);
        return sampleTests;
      }
      
      setFeaturedTests(testsData);
      setIsBackendConnected(true); // Mark as connected since API call succeeded
      return testsData; // Return data for success
    } catch (error) {
      console.error('❌ Error fetching featured tests:', error);
      console.error('❌ Error details:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      
      setError('Failed to fetch featured tests');
      setIsBackendConnected(false);
      return [];
    }
  };

  // Fetch all lab tests (auth required)
  const fetchAllTests = async () => {
    if (!isLoggedIn) {
      console.log('User not logged in, cannot fetch all tests');
      setError('Please log in to view all tests');
      return;
    }

    // Check if we have a valid token
    const token = localStorage.getItem('Access');
    if (!token) {
      console.log('No access token found');
      setError('Please log in to view all tests');
      return;
    }

    try {
      console.log('Fetching all lab tests from backend...');
      console.log('Using token:', token ? 'Token exists' : 'No token');
      console.log('Token value:', token ? token.substring(0, 20) + '...' : 'No token');
      const response = await getLabServices();
      console.log('All tests response:', response.data);
      
      // Handle different data structures
      let testsData = [];
      if (Array.isArray(response.data)) {
        testsData = response.data;
      } else if (response.data && Array.isArray(response.data.results)) {
        testsData = response.data.results;
      } else if (response.data && Array.isArray(response.data.data)) {
        testsData = response.data.data;
      }
      
      console.log('All tests count:', testsData.length);
      
      // If no tests found, provide some sample data for demonstration
      if (testsData.length === 0) {
        console.log('📋 No tests found in backend, providing sample data');
        const sampleTests = [
          {
            id: 1,
            name: "Complete Blood Count (CBC)",
            description: "A comprehensive blood test to check overall health",
            price: 299,
            duration: "Same day",
            category: "Blood Tests",
            image: "/Img/healthImg.png"
          },
          {
            id: 2,
            name: "Lipid Profile",
            description: "Cholesterol and triglyceride levels assessment",
            price: 399,
            duration: "Same day",
            category: "Heart Health",
            image: "/Img/healthImg1.png"
          },
          {
            id: 3,
            name: "Thyroid Function Test",
            description: "Comprehensive thyroid hormone analysis",
            price: 599,
            duration: "Same day",
            category: "Hormone Tests",
            image: "/Img/healthImg.png"
          },
          {
            id: 4,
            name: "Liver Function Test",
            description: "Assessment of liver health and function",
            price: 449,
            duration: "Same day",
            category: "Organ Function",
            image: "/Img/healthImg1.png"
          },
          {
            id: 5,
            name: "Kidney Function Test",
            description: "Evaluation of kidney health and filtration",
            price: 349,
            duration: "Same day",
            category: "Organ Function",
            image: "/Img/healthImg.png"
          },
          {
            id: 6,
            name: "Diabetes Panel",
            description: "Comprehensive diabetes screening and monitoring",
            price: 499,
            duration: "Same day",
            category: "Metabolic Tests",
            image: "/Img/healthImg1.png"
          }
        ];
        setAllTests(sampleTests);
        setError(null);
        return;
      }
      
      setAllTests(testsData);
      setError(null); // Clear any previous errors
    } catch (error) {
      console.error('Error fetching all tests:', error);
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      });
      
      setError('Failed to fetch all tests');
    }
  };

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      console.log('🔄 Loading TestServices data...');
      
      // Set loading to true initially
      setLoading(true);
      setError(null);
      setConnectionError(null);
      
      try {
        console.log('🔍 Attempting backend connection...');
        await testBackendConnection();
        console.log('🎉 Backend connection successful!');
        
        // If backend is available, try to fetch real data
        try {
          await fetchFeaturedTests();
        } catch (featuredError) {
          console.log('⚠️ Featured tests fetch failed');
        }
        
        // Only fetch all tests if user is logged in
        if (isLoggedIn) {
          try {
            await fetchAllTests();
          } catch (allTestsError) {
            console.log('⚠️ All tests fetch failed');
          }
        }
      } catch (connectionError) {
        console.log('⚠️ Backend not available');
        setIsBackendConnected(false);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [isLoggedIn]);


  // Filter tests based on search and category
  useEffect(() => {
    const currentTests = activeTab === 'featured' ? featuredTests : allTests;
    // Ensure currentTests is always an array
    const safeCurrentTests = Array.isArray(currentTests) ? currentTests : [];
    let filtered = safeCurrentTests;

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
  // Ensure currentTests is always an array
  const safeCurrentTests = Array.isArray(currentTests) ? currentTests : [];
  const categories = [...new Set(safeCurrentTests.map(test => test.category).filter(Boolean))];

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
              style={{ 
                border: 'none', 
                backgroundColor: '#FFFFFF',
                borderRadius: '50px',
                padding: '14px 20px',
                fontSize: '15px',
                fontWeight: '400',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                transition: 'all 0.3s ease',
                backdropFilter: 'blur(10px)'
              }}
              onFocus={(e) => {
                e.target.style.border = 'none';
                e.target.style.boxShadow = '0 8px 30px rgba(59, 130, 246, 0.2)';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onBlur={(e) => {
                e.target.style.border = 'none';
                e.target.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
                e.target.style.transform = 'translateY(0)';
              }}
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