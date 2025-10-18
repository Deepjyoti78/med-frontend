import axios from 'axios';

const API_BASE_URL = 'http://localhost:9005/api';

// Create axios instance for OTP API calls
const otpApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

class OTPService {
  /**
   * Send OTP to mobile number
   * @param {string} mobile - Mobile number
   * @returns {Promise} API response
   */
  async sendOTP(mobile) {
    try {
      const response = await otpApi.post('/otp/send-otp/', {
        mobile: mobile
      });
      console.log('OTP sent successfully to:', mobile);
      return {
        success: true,
        data: response.data,
        message: response.data.message || 'OTP sent successfully'
      };
    } catch (error) {
      console.error('Send OTP Error:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.response?.data?.error || 'Failed to send OTP. Please try again.',
        error: error.response?.data
      };
    }
  }

  /**
   * Verify OTP and get JWT tokens
   * @param {string} mobile - Mobile number
   * @param {string} otp - OTP code
   * @returns {Promise} API response with tokens and user data
   */
  async verifyOTP(mobile, otp) {
    try {
      console.log('Verifying OTP:', { mobile, otp });
      const response = await otpApi.post('/otp/verify-otp/', {
        mobile: mobile,
        otp: otp
      });
      
      console.log('OTP verification successful:', response.data);
      return {
        success: true,
        data: response.data,
        tokens: response.data.tokens,
        user: response.data.user,
        message: response.data.message || 'OTP verified successfully'
      };
    } catch (error) {
      console.error('Verify OTP Error:', error);
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      
      let errorMessage = 'Invalid OTP. Please try again.';
      
      if (error.response?.status === 400) {
        if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        } else {
          errorMessage = 'Invalid OTP. Please check the OTP sent to your mobile number.';
        }
      }
      
      return {
        success: false,
        message: errorMessage,
        error: error.response?.data,
        status: error.response?.status
      };
    }
  }

  /**
   * Register new user (if needed for additional user data)
   * @param {Object} userData - User registration data
   * @returns {Promise} API response
   */
  async registerUser(userData) {
    try {
      const response = await otpApi.post('/accounts/register/', userData);
      return {
        success: true,
        data: response.data,
        message: response.data.message || 'User registered successfully'
      };
    } catch (error) {
      console.error('Register User Error:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.response?.data?.error || 'Registration failed. Please try again.',
        error: error.response?.data
      };
    }
  }

  /**
   * Test OTP for development (uses real API with "123456")
   * @param {string} mobile - Mobile number
   * @returns {Promise} Real API response
   */
  async testOTP(mobile) {
    console.log(`Test OTP: Sending real OTP request for mobile ${mobile}`);
    // Use the real sendOTP method
    return await this.sendOTP(mobile);
  }

  /**
   * Test OTP verification for development (uses real API)
   * @param {string} mobile - Mobile number
   * @param {string} otp - OTP code (should be "123456")
   * @returns {Promise} Real API response with tokens
   */
  async testVerifyOTP(mobile, otp) {
    console.log(`Test OTP Verification: Using real API for mobile ${mobile} with OTP ${otp}`);
    // Use the real verifyOTP method
    return await this.verifyOTP(mobile, otp);
  }
}

// Create and export singleton instance
const otpService = new OTPService();
export default otpService;

// Export individual methods for backward compatibility
export const { sendOTP, verifyOTP, registerUser, testOTP, testVerifyOTP } = otpService;
