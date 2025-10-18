import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUser } from '../../context/UserContext';

// Protected Route component to guard routes that require authentication
const ProtectedRoute = ({ children }) => {
    const { userData, isLoggedIn, isInitialized } = useUser();
    const location = useLocation();

    console.log('ProtectedRoute: isInitialized:', isInitialized, 'userData:', !!userData, 'isLoggedIn:', isLoggedIn);
    console.log('ProtectedRoute: localStorage check - userData:', !!localStorage.getItem('userData'), 'Access:', !!localStorage.getItem('Access'));

    // Show loading while UserContext is initializing
    if (!isInitialized) {
        console.log('ProtectedRoute: Still initializing, showing loading...');
        return (
            <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '200px',
                fontSize: '18px',
                color: '#0552AA'
            }}>
                Checking authentication...
            </div>
        );
    }

    // Simple authentication check - only use context state
    const userIsLoggedIn = isLoggedIn && userData;

    console.log('ProtectedRoute: isLoggedIn:', isLoggedIn, 'userData:', !!userData);
    console.log('ProtectedRoute: Final decision - userIsLoggedIn:', userIsLoggedIn);

    if (!userIsLoggedIn) {
        console.log('ProtectedRoute: User not logged in, redirecting to profile with default state');
        return <Navigate to="/profile" state={{ from: location }} replace />;
    }

    console.log('ProtectedRoute: User is logged in, rendering protected content');
    return children;
};

export default ProtectedRoute;