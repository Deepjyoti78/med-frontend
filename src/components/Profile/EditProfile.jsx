import React, { useState } from 'react';
import { Modal, Form, Button, Alert } from 'react-bootstrap';
import { useApiData } from '../../context/Datacontext';

const EditProfile = ({ show, onHide, currentUser, onProfileUpdate }) => {
    const { userData, setUserData } = useApiData();
    const [formData, setFormData] = useState({
        name: currentUser?.name || '',
        email: currentUser?.email || '',
        mobile: currentUser?.mobile || '',
        profilePicture: null
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleInputChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'profilePicture' && files[0]) {
            // Check file size (5MB limit)
            if (files[0].size > 5 * 1024 * 1024) {
                setError('File size exceeds 5MB limit');
                return;
            }
            setFormData(prev => ({
                ...prev,
                profilePicture: files[0]
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Create updated user data
            const updatedUser = {
                ...currentUser,
                ...formData,
                profilePicture: formData.profilePicture 
                    ? URL.createObjectURL(formData.profilePicture)
                    : currentUser?.profilePicture
            };

            // Update context state
            setUserData(updatedUser);
            
            // Update localStorage
            localStorage.setItem('userData', JSON.stringify(updatedUser));
            
            if (onProfileUpdate) {
                onProfileUpdate(updatedUser);
            }
            onHide();
        } catch (err) {
            setError('Failed to update profile. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            show={show}
            onHide={onHide}
            centered
            backdrop="static"
            keyboard={false}
        >
            <Modal.Header closeButton>
                <Modal.Title>Edit Profile</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label>Name</Form.Label>
                        <Form.Control
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                            placeholder="Enter your name"
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Email</Form.Label>
                        <Form.Control
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            required
                            placeholder="Enter your email"
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Mobile</Form.Label>
                        <Form.Control
                            type="tel"
                            name="mobile"
                            value={formData.mobile}
                            onChange={handleInputChange}
                            required
                            placeholder="Enter your mobile number"
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Profile Picture</Form.Label>
                        <Form.Control
                            type="file"
                            name="profilePicture"
                            onChange={handleInputChange}
                            accept="image/*"
                        />
                        <Form.Text className="text-muted">
                            Optional. Maximum size: 5MB
                        </Form.Text>
                    </Form.Group>

                    <div className="d-flex justify-content-end gap-2">
                        <Button variant="secondary" onClick={onHide} disabled={loading}>
                            Cancel
                        </Button>
                        <Button 
                            variant="primary" 
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </Form>
            </Modal.Body>
        </Modal>
    );
};

export default EditProfile;