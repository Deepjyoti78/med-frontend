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
   * Test OTP for development (uses "123456")
   * @param {string} mobile - Mobile number
   * @returns {Promise} Mock successful response
   */
  async testOTP(mobile) {
    console.log(`Test OTP: Using "123456" for mobile ${mobile}`);
    return {
      success: true,
      message: 'Test OTP sent successfully (use 123456 to verify)'
    };
  }

  /**
   * Test OTP verification for development
   * @param {string} mobile - Mobile number
   * @param {string} otp - OTP code (should be "123456")
   * @returns {Promise} Mock successful response with tokens
   */
  async testVerifyOTP(mobile, otp) {
    if (otp === '123456') {
      console.log(`Test OTP Verification: Success for mobile ${mobile}`);
      return {
        success: true,
        tokens: {
          access: `test_access_token_${Date.now()}`,
          refresh: `test_refresh_token_${Date.now()}`
        },
        user: {
          mobile: mobile,
          created_at: new Date().toISOString()
        },
        message: 'OTP verified successfully'
      };
    } else {
      return {
        success: false,
        message: 'Invalid OTP. Please use 123456 for testing.'
      };
    }
  }
}

// Create and export singleton instance
const otpService = new OTPService();
export default otpService;

// Export individual methods for backward compatibility
export const { sendOTP, verifyOTP, registerUser, testOTP, testVerifyOTP } = otpService;
