import axios from 'axios';

const API_BASE_URL = 'http://localhost:9005/api/accounts/';

class AddressService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('Access');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('token');
          localStorage.removeItem('userData');
          window.location.href = '/profile';
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Fetch all addresses for the current user
   * @returns {Promise<Array>} Array of address objects
   */
  async getAddresses() {
    try {
      const response = await this.api.get('/addresses/');
      return response.data;
    } catch (error) {
      console.error('Error fetching addresses:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch addresses');
    }
  }

  /**
   * Create a new address
   * @param {Object} addressData - Address data object
   * @returns {Promise<Object>} Created address object
   */
  async addAddress(addressData) {
    try {
      console.log('🚀 AddressService: Creating address with data:', addressData);
      console.log('🔑 AddressService: Auth token exists:', !!localStorage.getItem('Access'));
      console.log('🔑 AddressService: User data exists:', !!localStorage.getItem('userData'));
      
      // Validate required fields
      this.validateAddressData(addressData);
      console.log('✅ AddressService: Address data validation passed');
      
      console.log('📡 AddressService: Making API request to POST /addresses/');
      const response = await this.api.post('/addresses/', addressData);
      console.log('✅ AddressService: API Response - Status:', response.status);
      console.log('✅ AddressService: API Response - Data:', response.data);
      console.log('🎉 AddressService: Address created successfully!');
      return response.data;
    } catch (error) {
      console.error('❌ AddressService: Error creating address:', error);
      console.error('❌ AddressService: Error response:', error.response?.data);
      console.error('❌ AddressService: Error status:', error.response?.status);
      console.error('❌ AddressService: Error message:', error.message);
      throw new Error(error.response?.data?.message || 'Failed to create address');
    }
  }

  /**
   * Update an existing address
   * @param {number} addressId - ID of the address to update
   * @param {Object} addressData - Updated address data
   * @returns {Promise<Object>} Updated address object
   */
  async updateAddress(addressId, addressData) {
    try {
      if (!addressId) {
        throw new Error('Address ID is required');
      }
      
      // Validate required fields
      this.validateAddressData(addressData);
      
      const response = await this.api.put(`/addresses/${addressId}/`, addressData);
      return response.data;
    } catch (error) {
      console.error('Error updating address:', error);
      throw new Error(error.response?.data?.message || 'Failed to update address');
    }
  }

  /**
   * Delete an address
   * @param {number} addressId - ID of the address to delete
   * @returns {Promise<boolean>} Success status
   */
  async deleteAddress(addressId) {
    try {
      if (!addressId) {
        throw new Error('Address ID is required');
      }
      
      await this.api.delete(`/addresses/${addressId}/`);
      return true;
    } catch (error) {
      console.error('Error deleting address:', error);
      throw new Error(error.response?.data?.message || 'Failed to delete address');
    }
  }

  /**
   * Set an address as default
   * @param {number} addressId - ID of the address to set as default
   * @returns {Promise<Object>} Updated address object
   */
  async setDefaultAddress(addressId) {
    try {
      if (!addressId) {
        throw new Error('Address ID is required');
      }
      
      const response = await this.api.post(`/addresses/${addressId}/set-default/`);
      return response.data;
    } catch (error) {
      console.error('Error setting default address:', error);
      throw new Error(error.response?.data?.message || 'Failed to set default address');
    }
  }

  /**
   * Get the default address for the current user
   * @returns {Promise<Object|null>} Default address object or null
   */
  async getDefaultAddress() {
    try {
      const response = await this.api.get('/addresses/default/');
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null; // No default address found
      }
      console.error('Error fetching default address:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch default address');
    }
  }

  /**
   * Validate address data before sending to API
   * @param {Object} addressData - Address data to validate
   */
  validateAddressData(addressData) {
    const requiredFields = ['name', 'phone', 'pincode', 'address', 'city', 'state'];
    
    for (const field of requiredFields) {
      if (!addressData[field] || addressData[field].trim() === '') {
        throw new Error(`${field.charAt(0).toUpperCase() + field.slice(1)} is required`);
      }
    }

    // Validate phone number (10 digits)
    if (!/^\d{10}$/.test(addressData.phone)) {
      throw new Error('Phone number must be exactly 10 digits');
    }

    // Validate alternate phone if provided
    if (addressData.alternate_phone && !/^\d{10}$/.test(addressData.alternate_phone)) {
      throw new Error('Alternate phone number must be exactly 10 digits');
    }

    // Validate pincode (6 digits)
    if (!/^\d{6}$/.test(addressData.pincode)) {
      throw new Error('Pincode must be exactly 6 digits');
    }

    // Validate address type
    if (addressData.address_type && !['HOME', 'WORK'].includes(addressData.address_type)) {
      throw new Error('Address type must be either HOME or WORK');
    }
  }

  /**
   * Get Indian states list
   * @returns {Array} Array of state objects
   */
  getIndianStates() {
    return [
      { code: 'AP', name: 'Andhra Pradesh' },
      { code: 'AR', name: 'Arunachal Pradesh' },
      { code: 'AS', name: 'Assam' },
      { code: 'BR', name: 'Bihar' },
      { code: 'CT', name: 'Chhattisgarh' },
      { code: 'GA', name: 'Goa' },
      { code: 'GJ', name: 'Gujarat' },
      { code: 'HR', name: 'Haryana' },
      { code: 'HP', name: 'Himachal Pradesh' },
      { code: 'JK', name: 'Jammu and Kashmir' },
      { code: 'JH', name: 'Jharkhand' },
      { code: 'KA', name: 'Karnataka' },
      { code: 'KL', name: 'Kerala' },
      { code: 'MP', name: 'Madhya Pradesh' },
      { code: 'MH', name: 'Maharashtra' },
      { code: 'MN', name: 'Manipur' },
      { code: 'ML', name: 'Meghalaya' },
      { code: 'MZ', name: 'Mizoram' },
      { code: 'NL', name: 'Nagaland' },
      { code: 'OR', name: 'Odisha' },
      { code: 'PB', name: 'Punjab' },
      { code: 'RJ', name: 'Rajasthan' },
      { code: 'SK', name: 'Sikkim' },
      { code: 'TN', name: 'Tamil Nadu' },
      { code: 'TG', name: 'Telangana' },
      { code: 'TR', name: 'Tripura' },
      { code: 'UP', name: 'Uttar Pradesh' },
      { code: 'UT', name: 'Uttarakhand' },
      { code: 'WB', name: 'West Bengal' },
      { code: 'AN', name: 'Andaman and Nicobar Islands' },
      { code: 'CH', name: 'Chandigarh' },
      { code: 'DN', name: 'Dadra and Nagar Haveli' },
      { code: 'DD', name: 'Daman and Diu' },
      { code: 'DL', name: 'Delhi' },
      { code: 'LD', name: 'Lakshadweep' },
      { code: 'PY', name: 'Puducherry' }
    ];
  }
}

// Create and export a singleton instance
const addressService = new AddressService();
export default addressService;
