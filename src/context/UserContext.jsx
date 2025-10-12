import React, { createContext, useContext, useState, useEffect } from 'react';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [userData, setUserData] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        console.log('UserContext: useEffect running - checking login status');
        // Check if user is logged in on app load
        const token = localStorage.getItem('Access');
        const loggedIn = localStorage.getItem('isLoggedIn');
        
        console.log('UserContext: Token:', token ? 'exists' : 'missing');
        console.log('UserContext: Logged in flag:', loggedIn);
        
        if (token && loggedIn === 'true') {
            console.log('UserContext: User should be logged in, setting state');
            setIsLoggedIn(true);
            // Load user data from localStorage
            const storedUserData = localStorage.getItem('userData');
            if (storedUserData) {
                console.log('UserContext: Loading stored user data');
                setUserData(JSON.parse(storedUserData));
            } else {
                console.log('UserContext: No stored user data, creating default');
                // Create default user data
                const defaultData = {
                    name: 'User',
                    email: '',
                    mobile: localStorage.getItem('mobile') || '',
                    profilePicture: '/Img/user.png',
                    createdAt: new Date().toISOString()
                };
                setUserData(defaultData);
                localStorage.setItem('userData', JSON.stringify(defaultData));
            }
        } else {
            console.log('UserContext: User not logged in, clearing state');
            setIsLoggedIn(false);
            setUserData(null);
        }

        // Listen for storage changes (in case localStorage is cleared elsewhere)
        const handleStorageChange = (e) => {
            console.log('UserContext: Storage change detected:', e.key, e.newValue);
            if (e.key === 'Access' || e.key === 'isLoggedIn' || e.key === 'userData') {
                console.log('UserContext: Auth-related storage changed, rechecking login status');
                const newToken = localStorage.getItem('Access');
                const newLoggedIn = localStorage.getItem('isLoggedIn');
                
                if (!newToken || newLoggedIn !== 'true') {
                    console.log('UserContext: Auth data cleared, logging out user');
                    setIsLoggedIn(false);
                    setUserData(null);
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);
        
        // Listen for token refresh failure events
        const handleTokenRefreshFailed = () => {
            console.log('UserContext: Token refresh failed event received, logging out user');
            logout();
        };
        
        window.addEventListener('tokenRefreshFailed', handleTokenRefreshFailed);
        
        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('tokenRefreshFailed', handleTokenRefreshFailed);
        };
    }, []);

    const updateUserData = (newData) => {
        const updatedData = { ...userData, ...newData };
        setUserData(updatedData);
        localStorage.setItem('userData', JSON.stringify(updatedData));
    };

    const logout = () => {
        localStorage.removeItem('Access');
        localStorage.removeItem('refresh');
        localStorage.removeItem('userData');
        localStorage.removeItem('isLoggedIn');
        setUserData(null);
        setIsLoggedIn(false);
    };

    const login = (tokens, userInfo) => {
        console.log('UserContext: Login function called with:', { tokens, userInfo });
        setIsLoggedIn(true);
        
        // Store both access and refresh tokens
        if (tokens.access) {
            localStorage.setItem('Access', tokens.access);
        }
        if (tokens.refresh) {
            localStorage.setItem('refresh', tokens.refresh);
        }
        
        // Store user data
        setUserData(userInfo);
        localStorage.setItem('userData', JSON.stringify(userInfo));
        localStorage.setItem('isLoggedIn', 'true');
        
        console.log('UserContext: Login completed, userData set to:', userInfo);
    };

    const value = {
        userData,
        isLoggedIn,
        updateUserData,
        logout,
        login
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
