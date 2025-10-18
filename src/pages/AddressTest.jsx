import React, { useState, useEffect } from 'react';
import { Container, Alert, Button, Row, Col, Card, Badge, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaHome, FaBriefcase, FaMapMarkerAlt, FaPhone, FaCheck, FaUser } from 'react-icons/fa';
import AddressForm from '../components/AddressForm';
import addressService from '../context/AddressService';

const AddressTest = () => {
  const [addresses, setAddresses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  // Load addresses from backend on component mount
  useEffect(() => {
    console.log('AddressTest component mounted');
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      console.log('loadAddresses called');
      setLoading(true);
      setError(null);
      
      // Check if user is logged in
      const token = localStorage.getItem('Access');
      const userData = localStorage.getItem('userData');
      console.log('Token exists:', !!token);
      console.log('User data exists:', !!userData);
      
      if (!token || !userData) {
        setError('Please login to manage addresses. This is a demo page - addresses are stored locally.');
        setAddresses([]);
        setLoading(false);
        return;
      }

      // Always show some demo addresses when logged in
      const demoAddresses = [
        {
          id: 1,
          name: 'John Doe',
          phone: '9876543210',
          alternate_phone: '9876543211',
          address: '123 Main Street, Apartment 4B',
          locality: 'Connaught Place',
          city: 'New Delhi',
          state: 'Delhi',
          pincode: '110001',
          landmark: 'Near Metro Station',
          address_type: 'HOME',
          is_default: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
      
      console.log('Calling addressService.getAddresses()');
      try {
        const data = await addressService.getAddresses();
        console.log('Addresses loaded from API:', data);
        if (data && data.length > 0) {
          setAddresses(data);
        } else {
          setAddresses(demoAddresses);
          setError('No addresses found. Showing demo data.');
        }
      } catch (apiError) {
        console.log('API call failed, using demo data:', apiError);
        setAddresses(demoAddresses);
        setError('Using demo data. Backend API is not available.');
      }
    } catch (err) {
      console.error('Error in loadAddresses:', err);
      setError('Please login to manage addresses. This is a demo page - addresses are stored locally.');
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = () => {
    setEditingAddress(null);
    setShowForm(true);
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setShowForm(true);
  };

  const handleDeleteAddress = async (addressId) => {
    const address = addresses.find(addr => addr.id === addressId);
    if (window.confirm(`Are you sure you want to delete the address for ${address?.name}?`)) {
      try {
        // Check if user is logged in
        const token = localStorage.getItem('Access');
        const userData = localStorage.getItem('userData');
        if (!token || !userData) {
          setError('Please login to delete addresses. This is a demo page - addresses are stored locally.');
          return;
        }

        try {
          await addressService.deleteAddress(addressId);
          setAddresses(prev => prev.filter(addr => addr.id !== addressId));
          setSuccessMessage('Address deleted successfully!');
        } catch (apiError) {
          // Use mock delete when API fails
          setAddresses(prev => prev.filter(addr => addr.id !== addressId));
          setSuccessMessage('Address deleted successfully! (Demo mode)');
        }
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err) {
        setError('Please login to delete addresses. This is a demo page - addresses are stored locally.');
        console.error('Error deleting address:', err);
      }
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      // Check if user is logged in
      const token = localStorage.getItem('Access');
      const userData = localStorage.getItem('userData');
      if (!token || !userData) {
        setError('Please login to set default address. This is a demo page - addresses are stored locally.');
        return;
      }

      try {
        await addressService.setDefaultAddress(addressId);
        setAddresses(prev => 
          prev.map(addr => ({
            ...addr,
            is_default: addr.id === addressId
          }))
        );
        setSuccessMessage('Default address updated successfully!');
      } catch (apiError) {
        // Use mock set default when API fails
        setAddresses(prev => 
          prev.map(addr => ({
            ...addr,
            is_default: addr.id === addressId
          }))
        );
        setSuccessMessage('Default address updated successfully! (Demo mode)');
      }
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Please login to set default address. This is a demo page - addresses are stored locally.');
      console.error('Error setting default address:', err);
    }
  };

  const handleFormSave = async (savedAddress) => {
    try {
      console.log('📝 AddressTest: Form submitted with data:', savedAddress);
      setSaving(true);
      setError(null);
      
      // Check if user is logged in
      const token = localStorage.getItem('Access');
      const userData = localStorage.getItem('userData');
      console.log('🔐 AddressTest: Authentication check - Token:', !!token, 'UserData:', !!userData);
      
      if (!token || !userData) {
        console.log('❌ AddressTest: User not authenticated');
        setError('Please login to save addresses. This is a demo page - addresses are stored locally.');
        setSaving(false);
        return;
      }

      let result;
      if (editingAddress) {
        console.log('✏️ AddressTest: Updating existing address:', editingAddress.id);
        // Update existing address
        try {
          result = await addressService.updateAddress(editingAddress.id, savedAddress);
          console.log('✅ AddressTest: Address updated successfully:', result);
          setAddresses(prev => 
            prev.map(addr => 
              addr.id === editingAddress.id ? result : addr
            )
          );
          setSuccessMessage('Address updated successfully!');
        } catch (apiError) {
          console.log('⚠️ AddressTest: API update failed, using mock update:', apiError);
          // Use mock update when API fails
          result = { ...savedAddress, id: editingAddress.id, updated_at: new Date().toISOString() };
          setAddresses(prev => 
            prev.map(addr => 
              addr.id === editingAddress.id ? result : addr
            )
          );
          setSuccessMessage('Address updated successfully! (Demo mode)');
        }
      } else {
        console.log('➕ AddressTest: Adding new address');
        // Add new address
        try {
          console.log('📡 AddressTest: Calling addressService.addAddress()');
          result = await addressService.addAddress(savedAddress);
          console.log('✅ AddressTest: Address added successfully via API:', result);
          setAddresses(prev => {
            const newAddresses = [result, ...prev];
            console.log('📋 AddressTest: Updated addresses list:', newAddresses);
            return newAddresses;
          });
          setSuccessMessage('Address added successfully!');
        } catch (apiError) {
          console.log('⚠️ AddressTest: API add failed, using mock add:', apiError);
          // Use mock add when API fails
          result = { 
            ...savedAddress, 
            id: Date.now(), // Generate unique ID
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          console.log('🎭 AddressTest: Adding mock address:', result);
          setAddresses(prev => {
            const newAddresses = [result, ...prev];
            console.log('📋 AddressTest: Updated addresses list with mock:', newAddresses);
            return newAddresses;
          });
          setSuccessMessage('Address added successfully! (Demo mode)');
        }
      }
      setShowForm(false);
      setEditingAddress(null);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('❌ AddressTest: Unexpected error in handleFormSave:', err);
      setError('Failed to save address. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const getAddressTypeIcon = (type) => {
    return type === 'HOME' ? <FaHome /> : <FaBriefcase />;
  };

  const getAddressTypeColor = (type) => {
    return type === 'HOME' ? '#10b981' : '#3b82f6';
  };

  // Always render something, even if there are errors
  console.log('AddressTest render - loading:', loading, 'error:', error, 'addresses:', addresses.length);
  console.log('Addresses data:', addresses);
  
  return (
    <Container className="py-4">
      <div className="mb-4">
        <h2>Address Management Test Page</h2>
        <Alert variant="info">
          <strong>Note:</strong> This is a test page for address management. 
          All data is stored locally and will be lost on page refresh.
        </Alert>
        <div className="d-flex gap-2 mb-3 flex-wrap">
          <Link to="/" className="btn btn-outline-primary">
            ← Back to Home
          </Link>
          <Link to="/checkout" className="btn btn-primary">
            Test Checkout Flow
          </Link>
          <Link to="/product" className="btn btn-outline-success">
            Browse Medicines
          </Link>
          <Link to="/test-services" className="btn btn-outline-info">
            Lab Tests
          </Link>
        </div>
      </div>

      {error && (
        <Alert variant="warning" className="mb-4" dismissible onClose={() => setError(null)}>
          <strong>Notice:</strong> {error}
          <div className="mt-2">
            <Link to="/profile" className="btn btn-primary btn-sm me-2">
              <FaUser className="me-1" />
              Go to Profile
            </Link>
            <Link to="/" className="btn btn-outline-secondary btn-sm">
              <FaHome className="me-1" />
              Go Home
            </Link>
          </div>
        </Alert>
      )}

      {successMessage && (
        <Alert variant="success" className="mb-4" dismissible onClose={() => setSuccessMessage('')}>
          <FaCheck className="me-2" />
          {successMessage}
        </Alert>
      )}

      {loading && (
        <div className="text-center py-4">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading addresses...</p>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">Manage Addresses</h4>
        <div className="d-flex gap-2">
          <Button 
            variant="outline-primary" 
            onClick={loadAddresses}
            disabled={loading}
            size="sm"
          >
            {loading ? <Spinner animation="border" size="sm" className="me-2" /> : 'Refresh'}
          </Button>
          <Button 
            variant="primary" 
            onClick={handleAddAddress}
            className="d-flex align-items-center"
          >
            <FaPlus className="me-2" />
            Add New Address
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading addresses...</p>
        </div>
      ) : addresses.length === 0 ? (
        <Card className="text-center py-5">
          <Card.Body>
            <FaMapMarkerAlt size={48} className="text-muted mb-3" />
            <h5>No addresses found</h5>
            <p className="text-muted">Add your first address to get started</p>
            <Button variant="primary" onClick={handleAddAddress}>
              <FaPlus className="me-2" />
              Add Address
            </Button>
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {addresses.map((address) => (
            <Col key={address.id} md={6} lg={4} className="mb-4">
              <Card className="h-100">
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
                        <span className="badge bg-success ms-2">
                          <FaCheck className="me-1" />
                          Default
                        </span>
                      )}
                    </div>
                    <div className="btn-group">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        onClick={() => handleEditAddress(address)}
                        className="me-1"
                      >
                        <FaEdit className="me-1" />
                        Edit
                      </Button>
                      {!address.is_default && (
                        <Button
                          variant="outline-success"
                          size="sm"
                          onClick={() => handleSetDefault(address.id)}
                          className="me-1"
                        >
                          <FaCheck className="me-1" />
                          Set Default
                        </Button>
                      )}
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDeleteAddress(address.id)}
                      >
                        <FaTrash className="me-1" />
                        Delete
                      </Button>
                    </div>
                  </div>

                  <div className="mb-2">
                    <FaPhone className="me-2 text-muted" />
                    <span>{address.phone}</span>
                    {address.alternate_phone && (
                      <span className="text-muted ms-2">({address.alternate_phone})</span>
                    )}
                  </div>

                  <div className="mb-2">
                    <FaMapMarkerAlt className="me-2 text-muted" />
                    <span className="text-muted">
                      {address.address}
                      {address.locality && `, ${address.locality}`}
                      {address.landmark && `, ${address.landmark}`}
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
      )}

      {/* Address Form Modal */}
      <AddressForm
        show={showForm}
        onHide={() => {
          setShowForm(false);
          setEditingAddress(null);
        }}
        onSave={handleFormSave}
        editAddress={editingAddress}
        mode={editingAddress ? 'edit' : 'add'}
        isLoading={saving}
      />
    </Container>
  );
};

export default AddressTest;
