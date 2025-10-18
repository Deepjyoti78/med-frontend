import React, { useState } from 'react';
import { Modal, Button, Form, Row, Col, Alert } from 'react-bootstrap';
import { FaMapMarkerAlt, FaHome, FaBriefcase, FaPlus, FaTimes, FaUser, FaPhone } from 'react-icons/fa';

const AddressFormModal = ({ show, onHide, onSave, address = null, loading = false }) => {
    const isEdit = !!address;
    
    const [formData, setFormData] = useState({
        name: address?.name || '',
        phone: address?.phone || '',
        address: address?.address || '',
        locality: address?.locality || '',
        city: address?.city || '',
        state: address?.state || '',
        pincode: address?.pincode || '',
        type: address?.type || 'Home'
    });
    
    const [errors, setErrors] = useState({});

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        }
        
        if (!formData.phone.trim()) {
            newErrors.phone = 'Phone number is required';
        } else if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ''))) {
            newErrors.phone = 'Phone number must be 10 digits';
        }
        
        if (!formData.address.trim()) {
            newErrors.address = 'Address is required';
        }
        
        if (!formData.locality.trim()) {
            newErrors.locality = 'Locality is required';
        }
        
        if (!formData.city.trim()) {
            newErrors.city = 'City is required';
        }
        
        if (!formData.state.trim()) {
            newErrors.state = 'State is required';
        }
        
        if (!formData.pincode.trim()) {
            newErrors.pincode = 'Pincode is required';
        } else if (!/^\d{6}$/.test(formData.pincode.replace(/\D/g, ''))) {
            newErrors.pincode = 'Pincode must be 6 digits';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validateForm()) {
            onSave(formData, isEdit);
        }
    };

    const handleClose = () => {
        setErrors({});
        setFormData({
            name: '',
            phone: '',
            address: '',
            locality: '',
            city: '',
            state: '',
            pincode: '',
            type: 'Home'
        });
        onHide();
    };

    return (
        <Modal show={show} onHide={handleClose} size="lg" centered>
            <Modal.Header className="border-0 pb-0">
                <div className="d-flex align-items-center">
                    <FaMapMarkerAlt className="me-2 text-primary" />
                    <Modal.Title className="fw-bold">
                        {isEdit ? 'Edit Address' : 'Add New Address'}
                    </Modal.Title>
                </div>
                <Button 
                    variant="link" 
                    onClick={handleClose}
                    className="p-0 text-muted"
                >
                    <FaTimes size={20} />
                </Button>
            </Modal.Header>
            
            <Modal.Body className="pt-2">
                <Form onSubmit={handleSubmit}>
                    <Row className="g-3">
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="fw-medium">
                                    <FaUser className="me-2 text-primary" />
                                    Full Name
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    placeholder="Enter full name"
                                    isInvalid={!!errors.name}
                                    className="py-2"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.name}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                        
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="fw-medium">
                                    <FaPhone className="me-2 text-primary" />
                                    Phone Number
                                </Form.Label>
                                <Form.Control
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    placeholder="Enter phone number"
                                    isInvalid={!!errors.phone}
                                    className="py-2"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.phone}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                        
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="fw-medium">
                                    Address Type
                                </Form.Label>
                                <Form.Select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleInputChange}
                                    className="py-2"
                                >
                                    <option value="Home">
                                        <FaHome className="me-2" />
                                        Home
                                    </option>
                                    <option value="Office">
                                        <FaBriefcase className="me-2" />
                                        Office
                                    </option>
                                </Form.Select>
                            </Form.Group>
                        </Col>
                        
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="fw-medium">Pincode</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="pincode"
                                    value={formData.pincode}
                                    onChange={handleInputChange}
                                    placeholder="Enter pincode"
                                    isInvalid={!!errors.pincode}
                                    className="py-2"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.pincode}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                        
                        <Col md={12}>
                            <Form.Group>
                                <Form.Label className="fw-medium">Street Address</Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={2}
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    placeholder="Enter street address"
                                    isInvalid={!!errors.address}
                                    className="py-2"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.address}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                        
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="fw-medium">Locality</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="locality"
                                    value={formData.locality}
                                    onChange={handleInputChange}
                                    placeholder="Enter locality"
                                    isInvalid={!!errors.locality}
                                    className="py-2"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.locality}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                        
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="fw-medium">City</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleInputChange}
                                    placeholder="Enter city"
                                    isInvalid={!!errors.city}
                                    className="py-2"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.city}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                        
                        <Col md={12}>
                            <Form.Group>
                                <Form.Label className="fw-medium">State</Form.Label>
                                <Form.Control
                                    type="text"
                                    name="state"
                                    value={formData.state}
                                    onChange={handleInputChange}
                                    placeholder="Enter state"
                                    isInvalid={!!errors.state}
                                    className="py-2"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.state}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                    </Row>
                </Form>
            </Modal.Body>
            
            <Modal.Footer className="border-0 pt-0">
                <Button variant="outline-secondary" onClick={handleClose} className="px-4">
                    Cancel
                </Button>
                <Button 
                    variant="primary" 
                    onClick={handleSubmit}
                    disabled={loading}
                    className="px-4"
                >
                    {loading ? 'Saving...' : (isEdit ? 'Update Address' : 'Add Address')}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default AddressFormModal;
