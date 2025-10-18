import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Modal } from 'react-bootstrap';
import { 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaHome, 
  FaBriefcase, 
  FaMapMarkerAlt, 
  FaPhone, 
  FaCheck,
  FaExclamationTriangle
} from 'react-icons/fa';
import AddressForm from './AddressForm';
import addressService from '../context/AddressService';

const AddressManagement = ({ onAddressSelect, selectionMode = false, selectedAddressId = null }) => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [deletingAddress, setDeletingAddress] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await addressService.getAddresses();
      setAddresses(data);
    } catch (err) {
      setError(err.message);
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

  const handleDeleteAddress = (address) => {
    setDeletingAddress(address);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!deletingAddress) return;

    try {
      await addressService.deleteAddress(deletingAddress.id);
      setAddresses(prev => prev.filter(addr => addr.id !== deletingAddress.id));
      setShowDeleteModal(false);
      setDeletingAddress(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      await addressService.setDefaultAddress(addressId);
      setAddresses(prev => 
        prev.map(addr => ({
          ...addr,
          is_default: addr.id === addressId
        }))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleFormSave = (savedAddress) => {
    if (editingAddress) {
      // Update existing address
      setAddresses(prev => 
        prev.map(addr => 
          addr.id === savedAddress.id ? savedAddress : addr
        )
      );
    } else {
      // Add new address
      setAddresses(prev => [savedAddress, ...prev]);
    }
    setShowForm(false);
    setEditingAddress(null);
  };

  const handleAddressSelect = (address) => {
    if (onAddressSelect) {
      onAddressSelect(address);
    }
  };

  const getAddressTypeIcon = (type) => {
    return type === 'HOME' ? <FaHome /> : <FaBriefcase />;
  };

  const getAddressTypeColor = (type) => {
    return type === 'HOME' ? '#10b981' : '#3b82f6';
  };

  if (loading) {
    return (
      <Container className="py-4">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading addresses...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">
          {selectionMode ? 'Select Address' : 'Manage Addresses'}
        </h4>
        {!selectionMode && (
          <Button 
            variant="primary" 
            onClick={handleAddAddress}
            className="d-flex align-items-center"
          >
            <FaPlus className="me-2" />
            Add New Address
          </Button>
        )}
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">
          <FaExclamationTriangle className="me-2" />
          {error}
        </Alert>
      )}

      {addresses.length === 0 ? (
        <Card className="text-center py-5">
          <Card.Body>
            <FaMapMarkerAlt size={48} className="text-muted mb-3" />
            <h5>No addresses found</h5>
            <p className="text-muted">
              {selectionMode 
                ? 'Please add an address to continue with checkout' 
                : 'Add your first address to get started'
              }
            </p>
            {!selectionMode && (
              <Button variant="primary" onClick={handleAddAddress}>
                <FaPlus className="me-2" />
                Add Address
              </Button>
            )}
          </Card.Body>
        </Card>
      ) : (
        <Row>
          {addresses.map((address) => (
            <Col key={address.id} md={6} lg={4} className="mb-4">
              <Card 
                className={`h-100 ${selectionMode ? 'cursor-pointer' : ''} ${
                  selectedAddressId === address.id ? 'border-primary' : ''
                }`}
                onClick={() => selectionMode && handleAddressSelect(address)}
                style={{ 
                  cursor: selectionMode ? 'pointer' : 'default',
                  border: selectedAddressId === address.id ? '2px solid #0d6efd' : '1px solid #dee2e6'
                }}
              >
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
                    {!selectionMode && (
                      <div className="dropdown">
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          className="dropdown-toggle"
                          data-bs-toggle="dropdown"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Actions
                        </Button>
                        <ul className="dropdown-menu">
                          <li>
                            <button 
                              className="dropdown-item"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditAddress(address);
                              }}
                            >
                              <FaEdit className="me-2" />
                              Edit
                            </button>
                          </li>
                          {!address.is_default && (
                            <li>
                              <button 
                                className="dropdown-item"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSetDefault(address.id);
                                }}
                              >
                                <FaCheck className="me-2" />
                                Set as Default
                              </button>
                            </li>
                          )}
                          <li>
                            <button 
                              className="dropdown-item text-danger"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteAddress(address);
                              }}
                            >
                              <FaTrash className="me-2" />
                              Delete
                            </button>
                          </li>
                        </ul>
                      </div>
                    )}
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

                  {selectionMode && selectedAddressId === address.id && (
                    <div className="mt-3">
                      <Button 
                        variant="success" 
                        size="sm" 
                        className="w-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddressSelect(address);
                        }}
                      >
                        <FaCheck className="me-2" />
                        Selected
                      </Button>
                    </div>
                  )}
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
      />

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete this address?</p>
          {deletingAddress && (
            <div className="bg-light p-3 rounded">
              <strong>{deletingAddress.name}</strong><br />
              <small className="text-muted">
                {deletingAddress.address}, {deletingAddress.city}, {deletingAddress.state} - {deletingAddress.pincode}
              </small>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            <FaTrash className="me-2" />
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AddressManagement;
