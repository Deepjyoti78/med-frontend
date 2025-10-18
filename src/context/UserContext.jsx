import React, { createContext, useContext, useState, useEffect } from 'react';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
    // Initialize state with localStorage values immediately to prevent loops
    const [userData, setUserData] = useState(() => {
        try {
            const stored = localStorage.getItem('userData');
            return stored ? JSON.parse(stored) : null;
        } catch {
            return null;
        }
    });
    
    const [isLoggedIn, setIsLoggedIn] = useState(() => {
        const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
        return !!token;
    });
    
    const [isInitialized, setIsInitialized] = useState(true); // Always initialized


    const updateUserData = (newData) => {
        const updatedData = { ...userData, ...newData };
        setUserData(updatedData);
        localStorage.setItem('userData', JSON.stringify(updatedData));
    };

    const logout = () => {
        localStorage.removeItem('Access');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refresh');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userData');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('pendingWishlistAdd');
        localStorage.removeItem('userAddresses');
        
        setUserData(null);
        setIsLoggedIn(false);
    };

    const login = (tokens, userInfo) => {
        try {
            if (tokens.access) {
                localStorage.setItem('Access', tokens.access);
                localStorage.setItem('accessToken', tokens.access);
            }
            if (tokens.refresh) {
                localStorage.setItem('refresh', tokens.refresh);
                localStorage.setItem('refreshToken', tokens.refresh);
            }
            
            localStorage.setItem('userData', JSON.stringify(userInfo));
            localStorage.setItem('isLoggedIn', 'true');
            
            setUserData(userInfo);
            setIsLoggedIn(true);
            
        } catch (error) {
            console.error('Error during login:', error);
            localStorage.clear();
            setUserData(null);
            setIsLoggedIn(false);
        }
    };

    // Token validation function
    const validateToken = async () => {
        const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
        if (!token) {
            console.log('🔑 No token found for validation');
            return false;
        }

        try {
            // Test token with profile API call (more reliable than auth/test)
            const response = await fetch('http://localhost:9005/api/accounts/auth/profile/', {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                // Add timeout to prevent hanging
                signal: AbortSignal.timeout(5000)
            });

            if (response.ok) {
                const data = await response.json();
                console.log('✅ Token validation successful - profile data received');
                console.log('✅ User profile:', data);
                return true; // If we get profile data, token is valid
            } else if (response.status === 401) {
                console.log('❌ Token validation failed: 401 Unauthorized');
                return false;
            } else {
                // For other HTTP errors (500, 502, etc.), don't treat as token failure
                console.log('⚠️ Token validation failed with status:', response.status, '- treating as network issue');
                return true; // Assume token is valid if it's not a 401
            }
        } catch (error) {
            if (error.name === 'AbortError') {
                console.log('⚠️ Token validation timed out - treating as network issue');
            } else {
                console.error('❌ Token validation error:', error);
            }
            
            // Fallback: Check if token looks valid (has proper JWT format)
            if (token && token.includes('.')) {
                console.log('⚠️ Network error but token appears to be JWT format, assuming valid');
                return true;
            }
            
            // For network errors, don't treat as token failure
            return true; // Assume token is valid if we can't reach the server
        }
    };

    // Graceful token invalidation - don't force logout immediately
    const handleInvalidToken = () => {
        console.log('🔑 Token validation failed, but not forcing logout');
        // Don't immediately logout - let the user decide
        // Only clear invalid tokens from localStorage
        localStorage.removeItem('Access');
        localStorage.removeItem('accessToken');
        // Set user as not logged in but don't clear userData
        setIsLoggedIn(false);
    };

    // Check if user should be logged in on app start
    useEffect(() => {
        const checkUserState = async () => {
            const token = localStorage.getItem('Access') || localStorage.getItem('accessToken');
            const storedUserData = localStorage.getItem('userData');
            
            if (token && !isLoggedIn) {
                console.log('🔍 Found token but user not logged in, validating...');
                
                // Skip validation if backend is not available to prevent 401 loops
                try {
                    const isValid = await validateToken();
                    if (isValid) {
                        console.log('✅ Token is valid, restoring user state');
                        setIsLoggedIn(true);
                        if (storedUserData) {
                            try {
                                setUserData(JSON.parse(storedUserData));
                            } catch (error) {
                                console.error('❌ Error parsing stored user data:', error);
                            }
                        }
                    } else {
                        console.log('❌ Token is invalid, clearing state');
                        logout();
                    }
                } catch (error) {
                    console.log('⚠️ Token validation failed, assuming valid to prevent loops');
                    // If validation fails due to network issues, assume token is valid
                    setIsLoggedIn(true);
                    if (storedUserData) {
                        try {
                            setUserData(JSON.parse(storedUserData));
                        } catch (parseError) {
                            console.error('❌ Error parsing stored user data:', parseError);
                        }
                    }
                }
            }
        };
        
        checkUserState();
    }, [isLoggedIn, validateToken, logout]);

    const value = {
        userData,
        isLoggedIn,
        isInitialized,
        updateUserData,
        logout,
        login,
        validateToken,
        handleInvalidToken
    };

    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};

// For backward compatibility
export const UserService = {
    userData: null,
    logout: () => {
        localStorage.removeItem('Access');
        localStorage.removeItem('refresh');
        localStorage.removeItem('userData');
        localStorage.removeItem('isLoggedIn');
    }
};

export default UserContext;
