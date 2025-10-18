import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Tab, Tabs } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { 
    FaUser, 
    FaEnvelope, 
    FaPhone, 
    FaCalendarAlt, 
    FaShoppingCart, 
    FaHeart, 
    FaEdit, 
    FaSignOutAlt,
    FaShieldAlt,
    FaBell,
    FaCog,
    FaBox,
    FaFileMedicalAlt,
    FaCreditCard,
    FaMapMarkerAlt,
    FaHome,
    FaBriefcase,
    FaCheck
} from 'react-icons/fa';

const StandaloneProfile = () => {
    const navigate = useNavigate();
    const [userData, setUserData] = useState(null);
    const [activeTab, setActiveTab] = useState('profile');

    useEffect(() => {
        // Get user data from localStorage or create demo data
        const storedUserData = localStorage.getItem('userData');
        if (storedUserData) {
            try {
                setUserData(JSON.parse(storedUserData));
            } catch (error) {
                console.error('Error parsing user data:', error);
                setUserData(getDemoUserData());
            }
        } else {
            setUserData(getDemoUserData());
        }
    }, []);

    const getDemoUserData = () => {
        return {
            name: 'Demo User',
            email: 'demo@example.com',
            mobile: '9876543210',
            profilePicture: '/Img/user.png',
            createdAt: new Date().toISOString()
        };
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    // Mock data for demonstration
    const mockOrders = [
        { id: 'ORD001', date: new Date(), total: 1500, status: 'Delivered', items: 2 },
        { id: 'ORD002', date: new Date(Date.now() - 86400000 * 5), total: 2500, status: 'Shipped', items: 3 },
    ];

    const mockLabTests = [
        { id: 'TEST001', name: 'Blood Test', date: new Date(), status: 'Completed', bookingId: 'BK001' },
        { id: 'TEST002', name: 'Diabetes Test', date: new Date(Date.now() - 86400000 * 3), status: 'Pending', bookingId: 'BK002' },
    ];

    const mockAddresses = [
        {
            id: 1,
            name: userData?.name || 'Demo User',
            phone: '9876543210',
            address: '123 Main Street, Apartment 4B',
            locality: 'Connaught Place',
            city: 'New Delhi',
            state: 'Delhi',
            pincode: '110001',
            address_type: 'HOME',
            is_default: true
        },
        {
            id: 2,
            name: userData?.name || 'Demo User',
            phone: '9876543210',
            address: '456 Office Complex, Floor 2',
            locality: 'Cyber City',
            city: 'Gurgaon',
            state: 'Haryana',
            pincode: '122002',
            address_type: 'WORK',
            is_default: false
        }
    ];

    const getAddressTypeIcon = (type) => {
        return type === 'HOME' ? <FaHome /> : <FaBriefcase />;
    };

    const getAddressTypeColor = (type) => {
        return type === 'HOME' ? '#10b981' : '#3b82f6';
    };

    if (!userData) {
        return (
            <Container className="my-4">
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-2">Loading profile...</p>
                </div>
            </Container>
        );
    }

    return (
        <Container className="my-4">
            <div className="mb-4">
                <h2>User Profile (Standalone)</h2>
                <div className="d-flex gap-2 mb-3 flex-wrap">
                    <Button 
                        variant="outline-primary" 
                        onClick={() => navigate('/')}
                    >
                        ← Back to Home
                    </Button>
                    <Button 
                        variant="outline-success" 
                        onClick={() => navigate('/address-test')}
                    >
                        Manage Addresses
                    </Button>
                    <Button 
                        variant="outline-info" 
                        onClick={() => navigate('/product')}
                    >
                        Browse Medicines
                    </Button>
                </div>
            </div>

            <Row>
                <Col md={4} lg={3}>
                    <Card className="shadow-sm mb-4">
                        <Card.Body className="text-center">
                            <img 
                                src={userData?.profilePicture || '/Img/user.png'} 
                                alt="Profile" 
                                className="rounded-circle mb-3" 
                                style={{ width: '100px', height: '100px', objectFit: 'cover', border: '3px solid #0552AA' }} 
                            />
                            <h5 className="mb-1 fw-bold">{userData?.name || 'Guest User'}</h5>
                            <p className="text-muted small">{userData?.email || 'N/A'}</p>
                            <Button variant="outline-primary" size="sm">
                                <FaEdit className="me-2" />Edit Profile
                            </Button>
                        </Card.Body>
                    </Card>

                    <Card className="shadow-sm mb-4">
                        <Card.Body className="p-0">
                            <ul className="list-group list-group-flush">
                                <li 
                                    className={`list-group-item list-group-item-action ${activeTab === 'profile' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('profile')}
                                >
                                    <FaUser className="me-3" />Profile Details
                                </li>
                                <li 
                                    className={`list-group-item list-group-item-action ${activeTab === 'orders' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('orders')}
                                >
                                    <FaBox className="me-3" />My Orders
                                </li>
                                <li 
                                    className={`list-group-item list-group-item-action ${activeTab === 'labTests' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('labTests')}
                                >
                                    <FaFileMedicalAlt className="me-3" />My Lab Tests
                                </li>
                                <li 
                                    className={`list-group-item list-group-item-action ${activeTab === 'addresses' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('addresses')}
                                >
                                    <FaMapMarkerAlt className="me-3" />Addresses
                                </li>
                                <li className="list-group-item list-group-item-action text-danger" onClick={handleLogout}>
                                    <FaSignOutAlt className="me-3" />Logout
                                </li>
                            </ul>
                        </Card.Body>
                    </Card>
                </Col>

                <Col md={8} lg={9}>
                    <Card className="shadow-sm mb-4">
                        <Card.Body>
                            <Tabs
                                id="user-profile-tabs"
                                activeKey={activeTab}
                                onSelect={(k) => setActiveTab(k)}
                                className="mb-3 custom-tabs"
                            >
                                <Tab eventKey="profile" title={
                                    <span className="fw-medium">
                                        <FaUser className="me-2" size={16} />
                                        Profile
                                    </span>
                                }>
                                    <h5 className="mb-3 fw-bold" style={{ color: '#0552AA' }}>Personal Information</h5>
                                    <Row className="g-3">
                                        <Col md={6}>
                                            <Card className="info-card">
                                                <Card.Body>
                                                    <FaUser className="info-icon" />
                                                    <h6 className="info-label">Full Name</h6>
                                                    <p className="info-value">{userData?.name || 'N/A'}</p>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                        <Col md={6}>
                                            <Card className="info-card">
                                                <Card.Body>
                                                    <FaEnvelope className="info-icon" />
                                                    <h6 className="info-label">Email Address</h6>
                                                    <p className="info-value">{userData?.email || 'N/A'}</p>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                        <Col md={6}>
                                            <Card className="info-card">
                                                <Card.Body>
                                                    <FaPhone className="info-icon" />
                                                    <h6 className="info-label">Mobile Number</h6>
                                                    <p className="info-value">{userData?.mobile || 'N/A'}</p>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                        <Col md={6}>
                                            <Card className="info-card">
                                                <Card.Body>
                                                    <FaCalendarAlt className="info-icon" />
                                                    <h6 className="info-label">Member Since</h6>
                                                    <p className="info-value">
                                                        {userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString() : 'N/A'}
                                                    </p>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                    </Row>
                                </Tab>

                                <Tab eventKey="orders" title={
                                    <span className="fw-medium">
                                        <FaBox className="me-2" size={16} />
                                        Orders
                                    </span>
                                }>
                                    <h5 className="mb-3 fw-bold" style={{ color: '#0552AA' }}>My Orders</h5>
                                    <Row className="g-3">
                                        {mockOrders.map(order => (
                                            <Col md={6} key={order.id}>
                                                <Card className="order-card">
                                                    <Card.Body>
                                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                                            <h6 className="mb-0">Order #{order.id}</h6>
                                                            <Badge bg={order.status === 'Delivered' ? 'success' : 'info'}>
                                                                {order.status}
                                                            </Badge>
                                                        </div>
                                                        <p className="text-muted small mb-1">
                                                            <FaCalendarAlt className="me-1" /> {order.date.toLocaleDateString()}
                                                        </p>
                                                        <p className="text-muted small mb-2">{order.items} items</p>
                                                        <h5 className="fw-bold">₹{order.total.toFixed(2)}</h5>
                                                        <Button variant="outline-primary" size="sm">View Details</Button>
                                                    </Card.Body>
                                                </Card>
                                            </Col>
                                        ))}
                                    </Row>
                                </Tab>

                                <Tab eventKey="labTests" title={
                                    <span className="fw-medium">
                                        <FaFileMedicalAlt className="me-2" size={16} />
                                        Lab Tests
                                    </span>
                                }>
                                    <h5 className="mb-3 fw-bold" style={{ color: '#0552AA' }}>My Lab Tests</h5>
                                    <Row className="g-3">
                                        {mockLabTests.map(test => (
                                            <Col md={6} key={test.id}>
                                                <Card className="lab-test-card">
                                                    <Card.Body>
                                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                                            <h6 className="mb-0">{test.name}</h6>
                                                            <Badge bg={test.status === 'Completed' ? 'success' : 'warning'}>
                                                                {test.status}
                                                            </Badge>
                                                        </div>
                                                        <p className="text-muted small mb-1">
                                                            <FaCalendarAlt className="me-1" /> {test.date.toLocaleDateString()}
                                                        </p>
                                                        <p className="text-muted small mb-2">Booking ID: {test.bookingId}</p>
                                                        <Button variant="outline-primary" size="sm">View Report</Button>
                                                    </Card.Body>
                                                </Card>
                                            </Col>
                                        ))}
                                    </Row>
                                </Tab>

                                <Tab eventKey="addresses" title={
                                    <span className="fw-medium">
                                        <FaMapMarkerAlt className="me-2" size={16} />
                                        Addresses
                                    </span>
                                }>
                                    <div className="mt-3">
                                        <div className="d-flex justify-content-between align-items-center mb-4">
                                            <h5 className="mb-0 fw-bold" style={{ color: '#0552AA', fontSize: '1.25rem' }}>Your Addresses</h5>
                                            <Button 
                                                variant="primary" 
                                                size="sm"
                                                onClick={() => navigate('/address-test')}
                                                className="d-flex align-items-center"
                                            >
                                                <FaMapMarkerAlt className="me-2" />
                                                Manage Addresses
                                            </Button>
                                        </div>
                                        
                                        <Row>
                                            {mockAddresses.map((address) => (
                                                <Col key={address.id} md={6} lg={4} className="mb-4">
                                                    <Card className="h-100 shadow-sm">
                                                        <Card.Body>
                                                            <div className="d-flex justify-content-between align-items-start mb-3">
                                                                <div className="d-flex align-items-center">
                                                                    <span 
                                                                        className="me-2"
                                                                        style={{ color: getAddressTypeColor(address.address_type) }}
                                                                    >
                                                                        {getAddressTypeIcon(address.address_type)}
                                                                    </span>
                                                                    <span className="fw-bold">{address.name}</span>
                                                                    {address.is_default && (
                                                                        <Badge bg="success" className="ms-2">
                                                                            <FaCheck className="me-1" />
                                                                            Default
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className="mb-2">
                                                                <FaPhone className="me-2 text-muted" />
                                                                <span>{address.phone}</span>
                                                            </div>

                                                            <div className="mb-2">
                                                                <FaMapMarkerAlt className="me-2 text-muted" />
                                                                <span className="text-muted">
                                                                    {address.address}
                                                                    {address.locality && `, ${address.locality}`}
                                                                </span>
                                                            </div>

                                                            <div className="text-muted small">
                                                                {address.city}, {address.state} - {address.pincode}
                                                            </div>
                                                        </Card.Body>
                                                    </Card>
                                                </Col>
                                            ))}
                                        </Row>
                                    </div>
                                </Tab>
                            </Tabs>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default StandaloneProfile;
