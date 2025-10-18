import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Tab, Tabs, Tooltip, OverlayTrigger, Alert, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { 
    FaUser, 
    FaEnvelope, 
    FaPhone, 
    FaEdit, 
    FaMapMarkerAlt,
    FaHome,
    FaBriefcase,
    FaCheck,
    FaPlus,
    FaCopy,
    FaTrash,
    FaSignOutAlt
} from 'react-icons/fa';
import EditProfileModal from '../components/EditProfileModal';
import AddressFormModal from '../components/AddressFormModal';
import { 
    updateProfile, 
    getAddresses, 
    addAddress, 
    updateAddress, 
    deleteAddress, 
    setDefaultAddress,
    checkBackendStatus
} from '../context/ProfileService';

// Enhanced AddressesTab Component
const AddressesTab = ({ addresses, loading, onAddAddress, onEditAddress, onDeleteAddress, onSetDefault }) => {
    const navigate = useNavigate();

    const handleAddAddress = () => {
        onAddAddress();
    };

    const handleCopyAddress = (address) => {
        const fullAddress = `${address.address}, ${address.locality}, ${address.city}, ${address.state} - ${address.pincode}`;
        navigator.clipboard.writeText(fullAddress);
    };

    if (loading) {
        return (
            <div className="text-center py-4">
                <Spinner animation="border" variant="primary" />
                <div className="mt-2 text-muted">Loading addresses...</div>
            </div>
        );
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h6 className="mb-1 fw-semibold">My Addresses</h6>
                    <p className="text-muted mb-0 small">Manage your delivery addresses</p>
                </div>
                <Button 
                    variant="primary" 
                    size="sm"
                    onClick={handleAddAddress}
                    className="px-3"
                >
                    <FaPlus className="me-1" />
                    Add Address
                </Button>
            </div>

            {addresses.length > 0 ? (
                <Row className="g-3">
                    {addresses.map((address) => (
                        <Col lg={6} key={address.id}>
                            <Card 
                                className={`h-100 transition-card ${
                                    address.is_default ? 'border-primary border-2 shadow-sm' : 'border'
                                }`}
                                style={{ borderRadius: '12px' }}
                            >
                                <Card.Body className="p-3">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div className="d-flex align-items-center">
                                            {address.type === 'Home' ? (
                                                <FaHome className="me-2 text-primary" size={16} />
                                            ) : (
                                                <FaBriefcase className="me-2 text-info" size={16} />
                                            )}
                                            <span className="fw-semibold">{address.name}</span>
                                        </div>
                                        {address.is_default && (
                                            <Badge bg="primary" className="px-2 py-1">
                                                <FaCheck className="me-1" />
                                                Default
                                            </Badge>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <div className="d-flex align-items-center mb-2">
                                            <FaPhone className="me-2 text-muted" size={14} />
                                            <span>{address.phone}</span>
                                            <OverlayTrigger
                                                placement="top"
                                                overlay={<Tooltip>Click to copy phone number</Tooltip>}
                                            >
                                                <Button 
                                                    variant="link" 
                                                    size="sm" 
                                                    className="p-0 ms-2 text-muted"
                                                    onClick={() => navigator.clipboard.writeText(address.phone)}
                                                >
                                                    <FaCopy size={12} />
                                                </Button>
                                            </OverlayTrigger>
                                        </div>
                                        <div className="d-flex align-items-start">
                                            <FaMapMarkerAlt className="me-2 text-muted mt-1" size={14} />
                                            <div className="flex-grow-1">
                                                <div className="fw-medium">{address.address}</div>
                                                <div className="text-muted small">
                                                    {address.locality}, {address.city} - {address.pincode}
                                                </div>
                                            </div>
                                            <OverlayTrigger
                                                placement="top"
                                                overlay={<Tooltip>Copy full address</Tooltip>}
                                            >
                                                <Button 
                                                    variant="link" 
                                                    size="sm" 
                                                    className="p-0 text-muted"
                                                    onClick={() => handleCopyAddress(address)}
                                                >
                                                    <FaCopy size={12} />
                                                </Button>
                                            </OverlayTrigger>
                                        </div>
                                    </div>

                                    <div className="d-flex gap-2">
                                        <Button 
                                            variant="outline-secondary" 
                                            size="sm"
                                            className="flex-grow-1"
                                            onClick={() => onEditAddress(address)}
                                        >
                                            <FaEdit className="me-1" />
                                            Edit
                                        </Button>
                                        {!address.is_default && (
                                            <Button 
                                                variant="outline-primary" 
                                                size="sm"
                                                className="flex-grow-1"
                                                onClick={() => onSetDefault(address.id)}
                                            >
                                                Set Default
                                            </Button>
                                        )}
                                        <Button 
                                            variant="outline-danger" 
                                            size="sm"
                                            onClick={() => onDeleteAddress(address.id)}
                                        >
                                            <FaTrash size={12} />
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            ) : (
                <div className="text-center py-5">
                    <FaMapMarkerAlt size={64} className="text-muted mb-3" />
                    <h5 className="text-muted mb-2">No addresses found</h5>
                    <p className="text-muted mb-4">Add your first address to get started with deliveries</p>
                    <Button 
                        variant="primary"
                        onClick={handleAddAddress}
                        className="px-4"
                    >
                        <FaPlus className="me-2" />
                        Add Your First Address
                    </Button>
                </div>
            )}
        </div>
    );
};


const UserProfile = () => {
    const { userData, logout, isLoggedIn, updateUserData, login } = useUser();
    const navigate = useNavigate();

    // Modal states
    const [showEditModal, setShowEditModal] = useState(false);
    const [showAddressModal, setShowAddressModal] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    
    // Data states
    const [addresses, setAddresses] = useState([]);
    const [backendStatus, setBackendStatus] = useState('checking');
    
    // Loading states
    const [loading, setLoading] = useState({
        profile: false,
        addresses: false,
        login: false
    });
    
    // Error states
    const [error, setError] = useState(null);
    
    const [activeTab, setActiveTab] = useState('profile');

    // Login form states
    const [loginForm, setLoginForm] = useState({
        phone: '',
        otp: ''
    });
    const [showOTP, setShowOTP] = useState(false);

    // Removed console.log to prevent spam

    // Load data when component mounts or user changes
    useEffect(() => {
        if (isLoggedIn) {
            checkBackendConnection();
            loadAddresses();
        }
    }, [isLoggedIn]);

    // Check backend connection status
    const checkBackendConnection = async () => {
        try {
            const status = await checkBackendStatus();
            setBackendStatus(status);
        } catch (error) {
            console.error('Error checking backend status:', error);
            setBackendStatus('disconnected');
        }
    };

    const loadAddresses = async () => {
        try {
            setLoading(prev => ({ ...prev, addresses: true }));
            const result = await getAddresses();
            
            if (result.success) {
                setAddresses(result.data);
                if (result.source === 'api') {
                    console.log('✅ Addresses loaded from backend API');
                } else {
                    console.log('⚠️ Addresses loaded from localStorage (backend unavailable)');
                }
            } else {
                setError('Failed to load addresses');
                setAddresses([]);
            }
        } catch (error) {
            console.error('Error loading addresses:', error);
            setError('Failed to load addresses');
            setAddresses([]);
        } finally {
            setLoading(prev => ({ ...prev, addresses: false }));
        }
    };


    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleLogin = async () => {
        if (!loginForm.phone) {
            setError('Please enter your phone number');
            return;
        }

        if (loginForm.phone.length !== 10) {
            setError('Please enter a valid 10-digit phone number');
            return;
        }

        try {
            setLoading(prev => ({ ...prev, login: true }));
            setError(null);

            if (!showOTP) {
                // Send OTP
                console.log('📱 Sending OTP to:', loginForm.phone);
                setShowOTP(true);
            } else {
                // Verify OTP and login
                if (!loginForm.otp) {
                    setError('Please enter the OTP');
                    return;
                }

                console.log('🔐 Verifying OTP:', loginForm.otp);
                
                // Create demo user data
                const demoUserData = {
                    name: `User ${loginForm.phone}`,
                    email: `user${loginForm.phone}@demo.com`,
                    mobile: loginForm.phone,
                    profilePicture: '/Img/user.png'
                };

                // Create demo tokens
                const demoTokens = {
                    access: `demo-token-${Date.now()}`,
                    refresh: `demo-refresh-${Date.now()}`
                };

                // Login user
                login(demoTokens, demoUserData);
                
                // Reset form
                setLoginForm({ phone: '', otp: '' });
                setShowOTP(false);
                
                console.log('✅ Login successful!');
            }
        } catch (error) {
            console.error('Login error:', error);
            setError('Login failed. Please try again.');
        } finally {
            setLoading(prev => ({ ...prev, login: false }));
        }
    };

    const handleDemoLogin = () => {
        const demoUserData = {
            name: 'Demo User',
            email: 'demo@example.com',
            mobile: '9876543210',
            profilePicture: '/Img/user.png'
        };

        const demoTokens = {
            access: `demo-token-${Date.now()}`,
            refresh: `demo-refresh-${Date.now()}`
        };

        login(demoTokens, demoUserData);
        console.log('✅ Demo login successful!');
    };

    const handleSaveProfile = async (profileData) => {
        try {
            setLoading(prev => ({ ...prev, profile: true }));
            setError(null);
            
            console.log('🔄 Updating profile:', profileData);
            const response = await updateProfile(profileData);
            console.log('✅ Profile update response:', response);
            
            // Update user data with the profile from response
            if (response && response.profile) {
                updateUserData(response.profile);
                console.log('✅ User data updated successfully from backend');
            } else if (response && response.success) {
                // Handle success response without profile data
                updateUserData(profileData);
                console.log('✅ User data updated with form data');
            } else {
                // Final fallback: update with the form data
                updateUserData(profileData);
                console.log('✅ User data updated with form data');
            }
            
            setShowEditModal(false);
            setError(null); // Clear any previous errors
        } catch (error) {
            console.error('❌ Error updating profile:', error);
            setError('Failed to update profile');
        } finally {
            setLoading(prev => ({ ...prev, profile: false }));
        }
    };

    const handleAddAddress = () => {
        setEditingAddress(null);
        setShowAddressModal(true);
    };

    const handleEditAddress = (address) => {
        setEditingAddress(address);
        setShowAddressModal(true);
    };

    const handleSaveAddress = async (addressData, isEdit) => {
        try {
            setLoading(prev => ({ ...prev, addresses: true }));
            setError(null);
            
            let result;
            if (isEdit) {
                // Update existing address
                result = await updateAddress(editingAddress.id, addressData);
            } else {
                // Add new address
                result = await addAddress(addressData);
            }
            
            if (result.success) {
                // Show success message based on source
                if (result.source === 'api') {
                    console.log('✅ Address saved successfully via API');
                } else {
                    console.log('⚠️ Address saved locally (backend unavailable)');
                }
                
                // Refresh addresses list
                loadAddresses();
                
                setShowAddressModal(false);
                setEditingAddress(null);
                setError(null);
            } else {
                setError('Failed to save address');
            }
            
        } catch (error) {
            console.error('Error saving address:', error);
            setError('Failed to save address');
        } finally {
            setLoading(prev => ({ ...prev, addresses: false }));
        }
    };

    const handleDeleteAddress = async (addressId) => {
        if (window.confirm('Are you sure you want to delete this address?')) {
            try {
                setLoading(prev => ({ ...prev, addresses: true }));
                const result = await deleteAddress(addressId);
                
                if (result.success) {
                    if (result.source === 'api') {
                        console.log('✅ Address deleted successfully via API');
                    } else {
                        console.log('⚠️ Address deleted locally (backend unavailable)');
                    }
                    loadAddresses(); // Reload addresses
                } else {
                    setError('Failed to delete address');
                }
            } catch (error) {
                console.error('Error deleting address:', error);
                setError('Failed to delete address');
            } finally {
                setLoading(prev => ({ ...prev, addresses: false }));
            }
        }
    };

    const handleSetDefaultAddress = async (addressId) => {
        try {
            setLoading(prev => ({ ...prev, addresses: true }));
            const result = await setDefaultAddress(addressId);
            
            if (result.success) {
                if (result.source === 'api') {
                    console.log('✅ Default address set successfully via API');
                } else {
                    console.log('⚠️ Default address set locally (backend unavailable)');
                }
                loadAddresses(); // Reload addresses
            } else {
                setError('Failed to set default address');
            }
        } catch (error) {
            console.error('Error setting default address:', error);
            setError('Failed to set default address');
        } finally {
            setLoading(prev => ({ ...prev, addresses: false }));
        }
    };

    const copyToClipboard = (text, label) => {
        navigator.clipboard.writeText(text);
        // You could add a toast notification here
    };

    // Redirect to home if user is not logged in
    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/');
        }
    }, [isLoggedIn, navigate]);

    // Show loading while redirecting
    if (!isLoggedIn) {
        return (
            <Container className="my-4">
                <Row className="justify-content-center">
                    <Col md={6} lg={5}>
                        <Card className="border-0 shadow-lg" style={{ borderRadius: '16px' }}>
                            <Card.Body className="p-5 text-center">
                                <div className="mb-4">
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="visually-hidden">Loading...</span>
                                    </div>
                                    <h3 className="fw-bold mb-2 mt-3">Redirecting...</h3>
                                    <p className="text-muted">Please wait while we redirect you to the home page</p>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
        );
    }

    return (
        <Container className="py-4" style={{ maxWidth: '1200px' }}>
            {/* Error Alert */}
            {error && (
                <Alert variant="danger" className="mb-3" dismissible onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {/* Backend Status Indicator */}
            {backendStatus === 'connected' && (
                <Alert variant="success" className="mb-3 d-flex align-items-center">
                    <div className="me-2">✅</div>
                    <div>
                        <strong>Connected to Backend</strong> - Your data is being saved to the server
                    </div>
                </Alert>
            )}
            {backendStatus === 'partial' && (
                <Alert variant="info" className="mb-3 d-flex align-items-center">
                    <div className="me-2">ℹ️</div>
                    <div>
                        <strong>Backend Partially Connected</strong> - Some features are using local storage. Profile updates are saved locally.
                    </div>
                </Alert>
            )}
            {backendStatus === 'disconnected' && (
                <Alert variant="warning" className="mb-3 d-flex align-items-center">
                    <div className="me-2">⚠️</div>
                    <div>
                        <strong>Backend Unavailable</strong> - Your data is being saved locally. Changes will sync when connection is restored.
                    </div>
                </Alert>
            )}
            {backendStatus === 'checking' && (
                <Alert variant="info" className="mb-3 d-flex align-items-center">
                    <div className="me-2">🔄</div>
                    <div>
                        <strong>Checking Backend Connection</strong> - Please wait...
                    </div>
                </Alert>
            )}

            {/* Header Section */}
            <Row className="mb-4">
                <Col xs={12}>
                    <div className="d-flex justify-content-between align-items-center">
                        <div>
                            <h3 className="mb-0 fw-bold">My Profile</h3>
                            <p className="text-muted mb-0 small">Manage your account and preferences</p>
                        </div>
                        <div className="d-flex gap-2">
                            <Button
                                variant="outline-primary"
                                onClick={() => setShowEditModal(true)}
                                className="px-4"
                            >
                                <FaEdit className="me-2" />
                                Edit Profile
                            </Button>
                            <Button
                                variant="outline-danger"
                                onClick={handleLogout}
                                className="px-4"
                                title="Logout from your account"
                            >
                                <FaSignOutAlt className="me-2" />
                                Sign Out
                            </Button>
                        </div>
                    </div>
                </Col>
            </Row>

            {/* Main Profile Card */}
            <Row>
                <Col xs={12}>
                    <Card className="border-0 shadow-sm" style={{ borderRadius: '16px' }}>
                        <Card.Body className="p-4">
                            {/* Profile Header Section */}
                            <Row className="mb-4 align-items-center">
                                <Col md={4} className="text-center mb-3 mb-md-0">
                                    <div className="mb-3 position-relative">
                                        <img
                                            src={userData?.profilePicture || '/Img/user.png'}
                                            alt="Profile"
                                            className="rounded-circle border border-2"
                                            style={{
                                                width: '100px',
                                                height: '100px',
                                                objectFit: 'cover',
                                                cursor: 'pointer',
                                                transition: 'transform 0.2s ease'
                                            }}
                                            onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                                            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                                        />
                                    </div>
                                    <h4 className="mb-2 fw-bold">{isLoggedIn ? (userData?.name || 'User') : 'Guest User'}</h4>
                                    <Badge 
                                        bg={isLoggedIn ? 'success' : 'secondary'} 
                                        className="mb-3 px-3 py-2"
                                    >
                                        {isLoggedIn ? 'Logged In' : 'Guest'}
                                    </Badge>
                                    <div className="text-muted">
                                        <div className="mb-1 d-flex align-items-center justify-content-center">
                                            <FaEnvelope className="me-2" size={14} />
                                            <span>{userData?.email || 'No email provided'}</span>
                                            {userData?.email && (
                                                <OverlayTrigger
                                                    placement="top"
                                                    overlay={<Tooltip>Copy email</Tooltip>}
                                                >
                                                    <Button 
                                                        variant="link" 
                                                        size="sm" 
                                                        className="p-0 ms-2 text-muted"
                                                        onClick={() => copyToClipboard(userData.email, 'email')}
                                                    >
                                                        <FaCopy size={12} />
                                                    </Button>
                                                </OverlayTrigger>
                                            )}
                                        </div>
                                        <div className="d-flex align-items-center justify-content-center">
                                            <FaPhone className="me-2" size={14} />
                                            <span>{userData?.mobile || 'No phone provided'}</span>
                                            {userData?.mobile && (
                                                <OverlayTrigger
                                                    placement="top"
                                                    overlay={<Tooltip>Copy phone number</Tooltip>}
                                                >
                                                    <Button 
                                                        variant="link" 
                                                        size="sm" 
                                                        className="p-0 ms-2 text-muted"
                                                        onClick={() => copyToClipboard(userData.mobile, 'phone')}
                                                    >
                                                        <FaCopy size={12} />
                                                    </Button>
                                                </OverlayTrigger>
                                            )}
                                        </div>
                                    </div>
                                    
                                    {/* Logout Button for Mobile/Smaller Screens */}
                                    <div className="mt-3 d-md-none">
                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={handleLogout}
                                            className="w-100"
                                            title="Logout from your account"
                                        >
                                            <FaSignOutAlt className="me-2" />
                                            Sign Out
                                        </Button>
                                    </div>
                                </Col>
                                
                                <Col md={8}>
                                    {/* Tabs Section */}
                                    <Tabs
                                        activeKey={activeTab}
                                        onSelect={(k) => setActiveTab(k)}
                                        className="mb-0"
                                        style={{ borderBottom: '1px solid #dee2e6' }}
                                    >
                                        <Tab 
                                            eventKey="profile" 
                                            title={
                                                <span className="d-flex align-items-center px-3 py-2">
                                                    <FaUser className="me-2" />
                                                    Personal Information
                                                </span>
                                            }
                                        >
                                            <div className="pt-3">
                                                <Row className="g-3">
                                                    <Col md={4}>
                                                        <Card className="border h-100 transition-card" style={{ borderRadius: '12px' }}>
                                                            <Card.Body className="p-4 text-center">
                                                                <FaUser className="text-primary mb-3" size={32} />
                                                                <h6 className="mb-2">Full Name</h6>
                                                                <p className="text-muted mb-0">{userData?.name || 'Not provided'}</p>
                                                            </Card.Body>
                                                        </Card>
                                                    </Col>
                                                    <Col md={4}>
                                                        <Card className="border h-100 transition-card" style={{ borderRadius: '12px' }}>
                                                            <Card.Body className="p-4 text-center">
                                                                <FaEnvelope className="text-success mb-3" size={32} />
                                                                <h6 className="mb-2">Email Address</h6>
                                                                <p className="text-muted mb-0">{userData?.email || 'Not provided'}</p>
                                                            </Card.Body>
                                                        </Card>
                                                    </Col>
                                                    <Col md={4}>
                                                        <Card className="border h-100 transition-card" style={{ borderRadius: '12px' }}>
                                                            <Card.Body className="p-4 text-center">
                                                                <FaPhone className="text-info mb-3" size={32} />
                                                                <h6 className="mb-2">Phone Number</h6>
                                                                <p className="text-muted mb-0">{userData?.mobile || 'Not provided'}</p>
                                                            </Card.Body>
                                                        </Card>
                                                    </Col>
                                                </Row>
                                            </div>
                                        </Tab>

                                        <Tab 
                                            eventKey="addresses" 
                                            title={
                                                <span className="d-flex align-items-center px-3 py-2">
                                                    <FaMapMarkerAlt className="me-2" />
                                                    Addresses ({addresses.length})
                                                </span>
                                            }
                                        >
                                            <div className="pt-3">
                                                <AddressesTab 
                                                    addresses={addresses}
                                                    loading={loading.addresses}
                                                    onAddAddress={handleAddAddress}
                                                    onEditAddress={handleEditAddress}
                                                    onDeleteAddress={handleDeleteAddress}
                                                    onSetDefault={handleSetDefaultAddress}
                                                />
                                            </div>
                                        </Tab>

                                    </Tabs>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>

            {/* Modals */}
            <EditProfileModal
                show={showEditModal}
                onHide={() => setShowEditModal(false)}
                userData={userData}
                onSave={handleSaveProfile}
                loading={loading.profile}
            />

            <AddressFormModal
                show={showAddressModal}
                onHide={() => setShowAddressModal(false)}
                address={editingAddress}
                onSave={handleSaveAddress}
                loading={loading.addresses}
            />
        </Container>
    );
};

export default UserProfile;