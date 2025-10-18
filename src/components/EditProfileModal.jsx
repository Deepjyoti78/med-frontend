import React, { useState } from 'react';
import { Modal, Button, Form, Row, Col, Alert } from 'react-bootstrap';
import { FaEdit, FaUser, FaEnvelope, FaPhone, FaTimes } from 'react-icons/fa';

const EditProfileModal = ({ show, onHide, userData, onSave, loading = false }) => {
    const [formData, setFormData] = useState({
        name: userData?.name || '',
        email: userData?.email || '',
        mobile: userData?.mobile || ''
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
        
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }
        
        if (!formData.mobile.trim()) {
            newErrors.mobile = 'Phone number is required';
        } else if (!/^\d{10}$/.test(formData.mobile.replace(/\D/g, ''))) {
            newErrors.mobile = 'Phone number must be 10 digits';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (validateForm()) {
            onSave(formData);
        }
    };

    const handleClose = () => {
        setErrors({});
        setFormData({
            name: userData?.name || '',
            email: userData?.email || '',
            mobile: userData?.mobile || ''
        });
        onHide();
    };

    return (
        <Modal show={show} onHide={handleClose} size="lg" centered>
            <Modal.Header className="border-0 pb-0">
                <div className="d-flex align-items-center">
                    <FaEdit className="me-2 text-primary" />
                    <Modal.Title className="fw-bold">Edit Profile</Modal.Title>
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
                                    placeholder="Enter your full name"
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
                                    <FaEnvelope className="me-2 text-primary" />
                                    Email Address
                                </Form.Label>
                                <Form.Control
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="Enter your email"
                                    isInvalid={!!errors.email}
                                    className="py-2"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.email}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                        
                        <Col md={12}>
                            <Form.Group>
                                <Form.Label className="fw-medium">
                                    <FaPhone className="me-2 text-primary" />
                                    Phone Number
                                </Form.Label>
                                <Form.Control
                                    type="tel"
                                    name="mobile"
                                    value={formData.mobile}
                                    onChange={handleInputChange}
                                    placeholder="Enter your phone number"
                                    isInvalid={!!errors.mobile}
                                    className="py-2"
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.mobile}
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
                    {loading ? 'Saving...' : 'Save Changes'}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default EditProfileModal;
