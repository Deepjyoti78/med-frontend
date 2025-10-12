import React, { useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Tab, Tabs } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useApiData } from '../context/Datacontext';
import { useCart } from '../context/Cartcontext';
import { useWishlist } from '../context/Wishlistcontext';
import { useUser } from '../context/UserContext';
import EditProfile from '../components/Profile/EditProfile';
import Loader from '../components/common/Loader';
import { format } from 'date-fns';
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
    FaCreditCard
} from 'react-icons/fa';

const UserProfile = () => {
    const { userData, logout } = useUser();
    const { cartItem } = useCart();
    const { wishListItem } = useWishlist();
    const { loading } = useApiData();
    const [showEditModal, setShowEditModal] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleProfileUpdate = (updatedUser) => {
        setShowEditModal(false);
    };

    if (loading) return <Loader />;

    // Mock data for demonstration
    const mockOrders = [
        { id: 1, date: '2024-01-15', items: 3, total: 450, status: 'Delivered' },
        { id: 2, date: '2024-01-10', items: 2, total: 320, status: 'In Transit' },
        { id: 3, date: '2024-01-05', items: 1, total: 180, status: 'Delivered' }
    ];

    const mockLabTests = [
        { id: 1, name: 'Blood Sugar Test', date: '2024-01-12', status: 'Completed' },
        { id: 2, name: 'Cholesterol Test', date: '2024-01-08', status: 'Pending' }
    ];

    return (
        <Container className="py-3" style={{ maxWidth: '1200px' }}>
            {/* Header Section */}
            <Row className="mb-3">
                <Col xs={12}>
                    <div className="d-flex align-items-center justify-content-between">
                        <h2 className="mb-0 fw-bold" style={{ color: '#0552AA', fontSize: '1.8rem', letterSpacing: '-0.5px' }}>
                            <FaUser className="me-2" />
                            My Profile
                        </h2>
                        <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => setShowEditModal(true)}
                            className="fw-medium"
                        >
                            <FaEdit className="me-1" />
                            Edit Profile
                        </Button>
                    </div>
                </Col>
            </Row>


            {/* Main Content Area - Big Card */}
            <Row>
                <Col xs={12}>
                    <Card className="border-0 shadow-sm" style={{ borderRadius: '16px' }}>
                        <Card.Body className="p-4">
                            <Row>
                                {/* Left Section - Elongated Sidebar */}
                                <Col lg={4} className="mb-4">
                                    <div className="text-center h-100 d-flex flex-column justify-content-between">
                                        <div>
                                            <div className="position-relative mb-3 mx-auto" style={{ width: '120px', height: '120px' }}>
                                                <img
                                                    src={userData?.profilePicture || '/Img/user.png'}
                                                    alt="Profile"
                                                    className="rounded-circle"
                                                    style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'cover',
                                                        border: '4px solid #fff',
                                                        boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
                                                    }}
                                                />
                                                <div 
                                                    className="position-absolute bottom-0 end-0 rounded-circle d-flex align-items-center justify-content-center"
                                                    style={{
                                                        width: '36px',
                                                        height: '36px',
                                                        background: '#0552AA',
                                                        border: '3px solid #fff'
                                                    }}
                                                >
                                                    <FaEdit size={14} className="text-white" />
                                                </div>
                                            </div>

                                            <h4 className="mb-2 fw-bold" style={{ color: '#0552AA', fontSize: '1.5rem' }}>
                                                {userData?.name || 'User'}
                                            </h4>
                                            
                                            <div className="mb-3">
                                                <Badge bg="success" className="mb-2 px-3 py-2" style={{ fontSize: '0.85rem', borderRadius: '20px' }}>
                                                    <FaShieldAlt className="me-1" />
                                                    Verified User
                                                </Badge>
                                            </div>

                                            <div className="text-start">
                                                <div className="d-flex align-items-center mb-3">
                                                    <FaEnvelope className="me-3 text-muted" size={16} />
                                                    <div>
                                                        <small className="text-muted fw-medium">Email</small>
                                                        <p className="mb-0 fw-medium">{userData?.email || 'No email provided'}</p>
                                                    </div>
                                                </div>
                                                
                                                <div className="d-flex align-items-center mb-3">
                                                    <FaPhone className="me-3 text-muted" size={16} />
                                                    <div>
                                                        <small className="text-muted fw-medium">Phone</small>
                                                        <p className="mb-0 fw-medium">{userData?.mobile || 'No mobile provided'}</p>
                                                    </div>
                                                </div>
                                                
                                                <div className="d-flex align-items-center mb-3">
                                                    <FaCalendarAlt className="me-3 text-muted" size={16} />
                                                    <div>
                                                        <small className="text-muted fw-medium">Member Since</small>
                                                        <p className="mb-0 fw-medium">
                                                            {userData?.createdAt 
                                                                ? format(new Date(userData.createdAt), 'MMMM dd, yyyy')
                                                                : 'Recently joined'
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {/* Action Buttons in Left Column */}
                                        <div className="mt-4">
                                            <div className="d-grid gap-2">
                                                <Button
                                                    variant="success"
                                                    onClick={() => setShowEditModal(true)}
                                                    className="rounded-pill fw-medium"
                                                    size="sm"
                                                >
                                                    <FaEdit className="me-2" />
                                                    Edit Profile
                                                </Button>
                                                <Button
                                                    variant="outline-danger"
                                                    onClick={handleLogout}
                                                    className="rounded-pill fw-medium"
                                                    size="sm"
                                                >
                                                    <FaSignOutAlt className="me-2" />
                                                    Logout
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </Col>

                                {/* Right Section - Wider Content Area */}
                                <Col lg={8}>
                                    <Tabs
                                        activeKey={activeTab}
                                        onSelect={(k) => setActiveTab(k)}
                                        className="border-bottom"
                                    >
                                        <Tab eventKey="profile" title={
                                            <span className="fw-medium">
                                                <FaUser className="me-2" size={16} />
                                                Profile
                                            </span>
                                        }>
                                            <h5 className="mb-3 fw-bold mt-3" style={{ color: '#0552AA', fontSize: '1.25rem' }}>Profile Information</h5>
                                            <Row className="g-3">
                                                {/* Profile Info Cards */}
                                                <Col md={6}>
                                                    <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                                        <Card.Body className="p-3">
                                                            <label className="form-label fw-medium text-muted mb-2">Full Name</label>
                                                            <p className="mb-0 fw-bold">{userData?.name || 'Not provided'}</p>
                                                        </Card.Body>
                                                    </Card>
                                                </Col>
                                                <Col md={6}>
                                                    <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                                        <Card.Body className="p-3">
                                                            <label className="form-label fw-medium text-muted mb-2">Email Address</label>
                                                            <p className="mb-0 fw-bold">{userData?.email || 'Not provided'}</p>
                                                        </Card.Body>
                                                    </Card>
                                                </Col>
                                                <Col md={6}>
                                                    <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                                        <Card.Body className="p-3">
                                                            <label className="form-label fw-medium text-muted mb-2">Phone Number</label>
                                                            <p className="mb-0 fw-bold">{userData?.mobile || 'Not provided'}</p>
                                                        </Card.Body>
                                                    </Card>
                                                </Col>
                                                <Col md={6}>
                                                    <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                                        <Card.Body className="p-3">
                                                            <label className="form-label fw-medium text-muted mb-2">Account Status</label>
                                                            <p className="mb-0">
                                                                <Badge bg="success" className="px-3 py-2" style={{ fontSize: '0.85rem', borderRadius: '20px' }}>Active</Badge>
                                                            </p>
                                                        </Card.Body>
                                                    </Card>
                                                </Col>
                                            </Row>
                                            
                                            {/* Overview Cards moved to lower right */}
                                            <div className="mt-4">
                                                <h6 className="mb-3 fw-bold" style={{ color: '#0552AA', fontSize: '1rem' }}>Quick Stats</h6>
                                                <Row className="g-3">
                                                    <Col md={6}>
                                                        <Card className="border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px' }}>
                                                            <Card.Body className="text-center text-white p-3">
                                                                <FaShoppingCart size={20} className="mb-2" />
                                                                <h5 className="mb-1 fw-bold">{cartItem?.length || 0}</h5>
                                                                <small className="fw-medium" style={{ fontSize: '0.8rem', opacity: '0.9' }}>Cart Items</small>
                                                            </Card.Body>
                                                        </Card>
                                                    </Col>
                                                    <Col md={6}>
                                                        <Card className="border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '12px' }}>
                                                            <Card.Body className="text-center text-white p-3">
                                                                <FaHeart size={20} className="mb-2" />
                                                                <h5 className="mb-1 fw-bold">{wishListItem?.length || 0}</h5>
                                                                <small className="fw-medium" style={{ fontSize: '0.8rem', opacity: '0.9' }}>Wishlist Items</small>
                                                            </Card.Body>
                                                        </Card>
                                                    </Col>
                                                    <Col md={6}>
                                                        <Card className="border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', borderRadius: '12px' }}>
                                                            <Card.Body className="text-center text-white p-3">
                                                                <FaBox size={20} className="mb-2" />
                                                                <h5 className="mb-1 fw-bold">{mockOrders.length}</h5>
                                                                <small className="fw-medium" style={{ fontSize: '0.8rem', opacity: '0.9' }}>Total Orders</small>
                                                            </Card.Body>
                                                        </Card>
                                                    </Col>
                                                    <Col md={6}>
                                                        <Card className="border-0 shadow-sm" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', borderRadius: '12px' }}>
                                                            <Card.Body className="text-center text-white p-3">
                                                                <FaFileMedicalAlt size={20} className="mb-2" />
                                                                <h5 className="mb-1 fw-bold">{mockLabTests.length}</h5>
                                                                <small className="fw-medium" style={{ fontSize: '0.8rem', opacity: '0.9' }}>Lab Tests</small>
                                                            </Card.Body>
                                                        </Card>
                                                    </Col>
                                                </Row>
                                            </div>
                                        </Tab>

                                        <Tab eventKey="orders" title={
                                            <span className="fw-medium">
                                                <FaBox className="me-2" size={16} />
                                                Orders
                                            </span>
                                        }>
                                            <h5 className="mb-3 fw-bold mt-3" style={{ color: '#0552AA', fontSize: '1.25rem' }}>Order History</h5>
                                            <Row className="g-3">
                                                {mockOrders.map(order => (
                                                    <Col md={6} key={order.id}>
                                                        <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                                            <Card.Body className="p-3">
                                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                                    <h6 className="mb-0 fw-bold">Order #{order.id}</h6>
                                                                    <Badge bg={order.status === 'Delivered' ? 'success' : 'warning'} className="px-3 py-2" style={{ fontSize: '0.85rem', borderRadius: '20px' }}>
                                                                        {order.status}
                                                                    </Badge>
                                                                </div>
                                                                <small className="text-muted d-block mb-2">
                                                                    {format(new Date(order.date), 'MMM dd, yyyy')}
                                                                </small>
                                                                <p className="mb-1 text-muted">{order.items} item(s)</p>
                                                                <p className="mb-0 fw-bold text-primary">₹{order.total}</p>
                                                            </Card.Body>
                                                        </Card>
                                                    </Col>
                                                ))}
                                            </Row>
                                        </Tab>

                                        <Tab eventKey="lab-tests" title={
                                            <span className="fw-medium">
                                                <FaFileMedicalAlt className="me-2" size={16} />
                                                Lab Tests
                                            </span>
                                        }>
                                            <h5 className="mb-3 fw-bold mt-3" style={{ color: '#0552AA', fontSize: '1.25rem' }}>Lab Test History</h5>
                                            <Row className="g-3">
                                                {mockLabTests.map(test => (
                                                    <Col md={6} key={test.id}>
                                                        <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                                            <Card.Body className="p-3">
                                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                                    <h6 className="mb-0 fw-bold">{test.name}</h6>
                                                                    <Badge bg={test.status === 'Completed' ? 'success' : 'warning'} className="px-3 py-2" style={{ fontSize: '0.85rem', borderRadius: '20px' }}>
                                                                        {test.status}
                                                                    </Badge>
                                                                </div>
                                                                <small className="text-muted">
                                                                    {format(new Date(test.date), 'MMM dd, yyyy')}
                                                                </small>
                                                            </Card.Body>
                                                        </Card>
                                                    </Col>
                                                ))}
                                            </Row>
                                        </Tab>

                                        <Tab eventKey="settings" title={
                                            <span className="fw-medium">
                                                <FaCog className="me-2" size={16} />
                                                Settings
                                            </span>
                                        }>
                                            <h5 className="mb-3 fw-bold mt-3" style={{ color: '#0552AA', fontSize: '1.25rem' }}>Account Settings</h5>
                                            <Row className="g-3">
                                                <Col md={6}>
                                                    <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                                        <Card.Body className="p-3">
                                                            <label className="form-label fw-medium mb-3">Notifications</label>
                                                            <div className="form-check form-switch">
                                                                <input className="form-check-input" type="checkbox" id="emailNotifications" defaultChecked />
                                                                <label className="form-check-label fw-medium" htmlFor="emailNotifications">
                                                                    Email Notifications
                                                                </label>
                                                            </div>
                                                        </Card.Body>
                                                    </Card>
                                                </Col>
                                                <Col md={6}>
                                                    <Card className="border-0 shadow-sm" style={{ borderRadius: '12px' }}>
                                                        <Card.Body className="p-3">
                                                            <label className="form-label fw-medium mb-3">Privacy</label>
                                                            <div className="form-check form-switch">
                                                                <input className="form-check-input" type="checkbox" id="profileVisibility" defaultChecked />
                                                                <label className="form-check-label fw-medium" htmlFor="profileVisibility">
                                                                    Profile Visibility
                                                                </label>
                                                            </div>
                                                        </Card.Body>
                                                    </Card>
                                                </Col>
                                            </Row>
                                        </Tab>
                                    </Tabs>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            <EditProfile
                show={showEditModal}
                onHide={() => setShowEditModal(false)}
                currentUser={userData}
                onProfileUpdate={handleProfileUpdate}
            />
        </Container>
    );
};

export default UserProfile;