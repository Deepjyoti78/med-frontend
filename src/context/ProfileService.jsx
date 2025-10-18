// Backend API Configuration
const API_BASE_URL = "http://localhost:9005/api";
const ADDRESS_ENDPOINT = `${API_BASE_URL}/accounts/addresses/`;

// Helper function to get access token
const getAccessToken = () => {
    return localStorage.getItem('Access') || localStorage.getItem('accessToken');
};

// Helper function to get headers
const getHeaders = () => {
    const token = getAccessToken();
    if (!token) {
        console.log('⚠️ No access token found, returning headers without auth');
        return {
            'Content-Type': 'application/json'
        };
    }
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
};

// Profile Management API calls
export const getProfile = async () => {
    try {
        console.log('🔄 Getting profile from API');
        const response = await fetch(`${API_BASE_URL}/accounts/auth/profile/`, {
            method: 'GET',
            headers: getHeaders()
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Profile retrieved successfully:', data);
            return data;
        } else {
            const errorData = await response.json();
            throw new Error(`API Error: ${response.status} - ${errorData.error || response.statusText}`);
        }
    } catch (error) {
        console.error('❌ Error getting profile:', error);
        throw error;
    }
};

export const updateProfile = async (profileData) => {
    try {
        console.log('🔄 Updating profile:', profileData);
        const response = await fetch(`${API_BASE_URL}/accounts/auth/profile/`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(profileData)
        });
        
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Profile updated successfully:', data);
            return data;
        } else {
            const errorData = await response.json();
            throw new Error(`API Error: ${response.status} - ${errorData.error || response.statusText}`);
        }
    } catch (error) {
        console.error('❌ Error updating profile:', error);
        throw error;
    }
};

// Address Management API calls with hybrid approach
export const getAddresses = async () => {
    try {
        console.log('🔄 Fetching addresses from API');
        const response = await fetch(ADDRESS_ENDPOINT, {
            method: 'GET',
            headers: getHeaders()
        });
        
        if (response.ok) {
            const addresses = await response.json();
            console.log('✅ Addresses fetched successfully from API:', addresses);
            return { success: true, data: addresses, source: 'api' };
        } else {
            throw new Error(`API Error: ${response.status}`);
        }
    } catch (error) {
        console.warn('⚠️ API failed, using localStorage fallback:', error.message);
        const addresses = JSON.parse(localStorage.getItem('userAddresses') || '[]');
        console.log('📝 Using localStorage addresses:', addresses);
        return { success: true, data: addresses, source: 'localStorage' };
    }
};

export const addAddress = async (addressData) => {
    try {
        console.log('🔄 Adding address via API:', addressData);
        const response = await fetch(ADDRESS_ENDPOINT, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify(addressData)
        });
        
        if (response.ok) {
            const newAddress = await response.json();
            console.log('✅ Address added successfully via API:', newAddress);
            return { success: true, data: newAddress, source: 'api' };
        } else {
            // Log the error details for debugging
            const errorText = await response.text();
            console.warn(`⚠️ Address API returned ${response.status}:`, errorText);
            throw new Error(`API Error: ${response.status}`);
        }
    } catch (error) {
        console.warn('⚠️ API failed, using localStorage fallback:', error);
        const newAddress = saveAddressLocally(addressData);
        console.log('📝 Address saved locally:', newAddress);
        return { success: true, data: newAddress, source: 'localStorage' };
    }
};

export const updateAddress = async (addressId, addressData) => {
    try {
        console.log('🔄 Updating address via API:', addressId, addressData);
        const response = await fetch(`${ADDRESS_ENDPOINT}${addressId}/`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(addressData)
        });
        
        if (response.ok) {
            const updatedAddress = await response.json();
            console.log('✅ Address updated successfully via API:', updatedAddress);
            return { success: true, data: updatedAddress, source: 'api' };
        } else {
            throw new Error(`API Error: ${response.status}`);
        }
    } catch (error) {
        console.warn('⚠️ API failed, using localStorage fallback:', error);
        const updatedAddress = updateAddressLocally(addressId, addressData);
        console.log('📝 Address updated locally:', updatedAddress);
        return { success: true, data: updatedAddress, source: 'localStorage' };
    }
};

export const deleteAddress = async (addressId) => {
    try {
        console.log('🔄 Deleting address via API:', addressId);
        const response = await fetch(`${ADDRESS_ENDPOINT}${addressId}/`, {
            method: 'DELETE',
            headers: getHeaders()
        });
        
        if (response.ok || response.status === 204) {
            console.log('✅ Address deleted successfully via API');
            return { success: true, source: 'api' };
        } else {
            throw new Error(`API Error: ${response.status}`);
        }
    } catch (error) {
        console.warn('⚠️ API failed, using localStorage fallback:', error);
        deleteAddressLocally(addressId);
        console.log('📝 Address deleted locally');
        return { success: true, source: 'localStorage' };
    }
};

export const setDefaultAddress = async (addressId) => {
    try {
        console.log('🔄 Setting default address via API:', addressId);
        const response = await fetch(`${ADDRESS_ENDPOINT}${addressId}/set_default/`, {
            method: 'POST',
            headers: getHeaders()
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('✅ Default address set successfully via API:', result);
            return { success: true, data: result, source: 'api' };
        } else {
            throw new Error(`API Error: ${response.status}`);
        }
    } catch (error) {
        console.warn('⚠️ API failed, using localStorage fallback:', error);
        setDefaultAddressLocally(addressId);
        console.log('📝 Default address set locally');
        return { success: true, source: 'localStorage' };
    }
};

// localStorage fallback methods
const saveAddressLocally = (addressData) => {
    const addresses = JSON.parse(localStorage.getItem('userAddresses') || '[]');
    const newAddress = {
        ...addressData,
        id: Date.now(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
    };
    addresses.push(newAddress);
    localStorage.setItem('userAddresses', JSON.stringify(addresses));
    return newAddress;
};

const updateAddressLocally = (id, addressData) => {
    const addresses = JSON.parse(localStorage.getItem('userAddresses') || '[]');
    const index = addresses.findIndex(addr => addr.id == id);
    if (index !== -1) {
        addresses[index] = {
            ...addresses[index],
            ...addressData,
            updated_at: new Date().toISOString()
        };
        localStorage.setItem('userAddresses', JSON.stringify(addresses));
        return addresses[index];
    }
    return null;
};

const deleteAddressLocally = (id) => {
    const addresses = JSON.parse(localStorage.getItem('userAddresses') || '[]');
    const filteredAddresses = addresses.filter(addr => addr.id != id);
    localStorage.setItem('userAddresses', JSON.stringify(filteredAddresses));
};

const setDefaultAddressLocally = (id) => {
    const addresses = JSON.parse(localStorage.getItem('userAddresses') || '[]');
    addresses.forEach(addr => {
        addr.is_default = addr.id == id;
    });
    localStorage.setItem('userAddresses', JSON.stringify(addresses));
};

// Backend status check
export const checkBackendStatus = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/test/`, {
            method: 'GET',
            headers: getHeaders()
        });
        if (response.ok) {
            // Check if profile endpoint is available
            try {
                const profileResponse = await fetch(`${API_BASE_URL}/accounts/auth/profile/`, {
                    method: 'GET',
                    headers: getHeaders()
                });
                if (profileResponse.ok) {
                    return 'connected';
                } else {
                    return 'partial'; // Backend connected but profile endpoint missing
                }
            } catch {
                return 'partial'; // Backend connected but profile endpoint missing
            }
        } else {
            return 'disconnected';
        }
    } catch (error) {
        return 'disconnected';
    }
};

// Orders API calls (placeholder for future implementation)
export const getOrders = async () => {
    try {
        console.log('🔄 Fetching orders from API');
        const response = await fetch(`${API_BASE_URL}/orders/`, {
            method: 'GET',
            headers: getHeaders()
        });
        
        if (response.ok) {
            const orders = await response.json();
            console.log('✅ Orders fetched successfully:', orders);
            return { success: true, data: orders, source: 'api' };
        } else {
            throw new Error(`API Error: ${response.status}`);
        }
    } catch (error) {
        console.warn('⚠️ Orders API not available, returning empty array:', error);
        return { success: true, data: { results: [] }, source: 'localStorage' };
    }
};

export const getOrderDetails = async (orderId) => {
    try {
        console.log('🔄 Fetching order details:', orderId);
        const response = await fetch(`${API_BASE_URL}/orders/${orderId}/`, {
            method: 'GET',
            headers: getHeaders()
        });
        
        if (response.ok) {
            const orderDetails = await response.json();
            console.log('✅ Order details fetched successfully:', orderDetails);
            return orderDetails;
        } else {
            throw new Error(`API Error: ${response.status}`);
        }
    } catch (error) {
        console.error('❌ Error fetching order details:', error);
        throw error;
    }
};

// Lab Tests API calls (placeholder for future implementation)
export const getLabTests = async () => {
    try {
        console.log('🔄 Fetching lab tests from API');
        const response = await fetch(`${API_BASE_URL}/lab-tests/`, {
            method: 'GET',
            headers: getHeaders()
        });
        
        if (response.ok) {
            const labTests = await response.json();
            console.log('✅ Lab tests fetched successfully:', labTests);
            return { success: true, data: labTests, source: 'api' };
        } else {
            throw new Error(`API Error: ${response.status}`);
        }
    } catch (error) {
        console.warn('⚠️ Lab tests API not available, returning empty array:', error);
        return { success: true, data: { results: [] }, source: 'localStorage' };
    }
};

export const getLabTestDetails = async (testId) => {
    try {
        console.log('🔄 Fetching lab test details:', testId);
        const response = await fetch(`${API_BASE_URL}/lab-tests/${testId}/`, {
            method: 'GET',
            headers: getHeaders()
        });
        
        if (response.ok) {
            const testDetails = await response.json();
            console.log('✅ Lab test details fetched successfully:', testDetails);
            return testDetails;
        } else {
            throw new Error(`API Error: ${response.status}`);
        }
    } catch (error) {
        console.error('❌ Error fetching lab test details:', error);
        throw error;
    }
};