import React, { useState, useEffect } from 'react';
import { Alert, Button } from 'react-bootstrap';
import { API_BASE_URL } from '../context/ApiService';

const BackendStatus = () => {
    const [status, setStatus] = useState('checking');
    const [error, setError] = useState(null);

    const checkBackendStatus = async () => {
        try {
            setStatus('checking');
            setError(null);

            // Test basic connectivity
            const response = await fetch(`${API_BASE_URL}/auth/test/`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                setStatus('connected');
                console.log('✅ Backend is connected and responding');
            } else {
                setStatus('error');
                setError(`Backend responded with status: ${response.status}`);
            }
        } catch (err) {
            setStatus('disconnected');
            setError(err.message);
            console.error('❌ Backend connection failed:', err);
        }
    };

    useEffect(() => {
        checkBackendStatus();
    }, []);

    const getStatusVariant = () => {
        switch (status) {
            case 'connected': return 'success';
            case 'disconnected': return 'danger';
            case 'error': return 'warning';
            default: return 'info';
        }
    };

    const getStatusMessage = () => {
        switch (status) {
            case 'connected': return 'Backend is connected and working properly';
            case 'disconnected': return 'Backend is not available - using fallback mode';
            case 'error': return `Backend error: ${error}`;
            default: return 'Checking backend connection...';
        }
    };

    if (status === 'checking') {
        return (
            <Alert variant="info" className="mb-3">
                <div className="d-flex align-items-center">
                    <div className="spinner-border spinner-border-sm me-2" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    Checking backend connection...
                </div>
            </Alert>
        );
    }

    return (
        <Alert variant={getStatusVariant()} className="mb-3">
            <div className="d-flex justify-content-between align-items-center">
                <div>
                    <strong>Backend Status:</strong> {getStatusMessage()}
                    {error && <div className="small text-muted mt-1">Error: {error}</div>}
                </div>
                <Button 
                    variant="outline-secondary" 
                    size="sm" 
                    onClick={checkBackendStatus}
                >
                    Retry
                </Button>
            </div>
        </Alert>
    );
};

export default BackendStatus;
