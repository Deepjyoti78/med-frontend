// User-related API calls
import axios from 'axios';

// Since we're using mock data for now, create a mock profile
const mockUserProfile = {
    getUserProfile: () => {
        const userData = localStorage.getItem('userData');
        if (userData) {
            return JSON.parse(userData);
        }
        // Return default user data if none exists
        return {
            name: 'User',
            email: '',
            mobile: localStorage.getItem('mobile') || '',
            profilePicture: '/Img/user.png',
            createdAt: new Date().toISOString()
        };
    },

    updateUserProfile: (newData) => {
        const currentData = mockUserProfile.getUserProfile();
        const updatedData = { ...currentData, ...newData };
        localStorage.setItem('userData', JSON.stringify(updatedData));
        return updatedData;
    }
};

export const getUserProfile = async () => {
    console.log('Checking authentication...');
    const token = localStorage.getItem('Access');
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    console.log('Auth status:', { token: !!token, isLoggedIn });
    
    if (!token || !isLoggedIn) {
        throw new Error('No authentication token found or not logged in');
    }

    try {
        console.log('Getting user profile from storage...');
        const userData = mockUserProfile.getUserProfile();
        console.log('User data from storage:', userData);
        
        // Initialize user data if it's empty
        if (!userData.name && !userData.email && !userData.mobile) {
            const mobile = localStorage.getItem('mobile');
            const defaultData = {
                name: 'User',
                email: '',
                mobile: mobile || '',
                profilePicture: '/Img/user.png',
                createdAt: new Date().toISOString()
            };
            console.log('Initializing default user data:', defaultData);
            localStorage.setItem('userData', JSON.stringify(defaultData));
            return { data: defaultData };
        }
        
        return { data: userData };
    } catch (error) {
        console.error('Detailed error in getUserProfile:', error);
        throw error;
    }
};

export const updateUserProfile = async (userData) => {
    const token = localStorage.getItem('Access');
    if (!token) {
        throw new Error('No authentication token found');
    }

    try {
        // For now, use mock data instead of actual API call
        const updatedData = mockUserProfile.updateUserProfile(userData);
        return { data: updatedData };
    } catch (error) {
        console.error('Error updating user profile:', error);
        throw error;
    }
};

export const logoutUser = () => {
    localStorage.removeItem('Access');
    localStorage.removeItem('refresh');
    localStorage.removeItem('userData');
    localStorage.removeItem('isLoggedIn');
};