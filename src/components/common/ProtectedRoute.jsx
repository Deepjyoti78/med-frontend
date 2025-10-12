import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUser } from '../../context/UserContext';

// Protected Route component to guard routes that require authentication
const ProtectedRoute = ({ children }) => {
    const { userData } = useUser();
    const location = useLocation();

    // Check if user is logged in by checking if userData exists
    const isLoggedIn = !!userData;

    if (!isLoggedIn) {
        // Redirect to login and save the attempted URL
        return <Navigate to="/LoginPage" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;