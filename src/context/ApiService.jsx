import axios from "axios";

// Use direct backend URL for OTP authentication
// In production, this should be your actual backend URL
const DEV_PROXY = '/api';
const PROD_API = "http://localhost:9005/api";
const API_URL = import.meta.env.DEV ? "http://localhost:9005/api" : PROD_API;

// This is the main Axios instance we will use for authenticated calls
const api = axios.create({
  baseURL: API_URL,
});

// This is a separate instance for public endpoints (no auth required)
const publicApi = axios.create({
  baseURL: API_URL,
});

// This interceptor automatically adds your access token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("Access");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// This interceptor automatically refreshes your token if it's expired
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Handle 401 errors (token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      console.log('🔄 Token expired, attempting refresh...');
      originalRequest._retry = true;
      
      try {
        const refresh = localStorage.getItem("refresh");
        if (!refresh) {
          console.log('❌ No refresh token found');
          throw new Error("No refresh token");
        }

        console.log('🔄 Refreshing token...');
        const res = await axios.post(`${API_URL}/auth/token/refresh/`, {
          refresh: refresh,
        });

        const newAccess = res.data.access;
        console.log('✅ Token refreshed successfully');
        
        // Update localStorage
        localStorage.setItem("Access", newAccess);
        
        // Update the original request with new token
        originalRequest.headers["Authorization"] = `Bearer ${newAccess}`;
        
        // Retry the original request
        console.log('🔄 Retrying original request with new token...');
        return api(originalRequest);
        
      } catch (err) {
        console.log('❌ Token refresh failed:', err);
        
        // If refresh fails, clear tokens and let UserContext handle logout
        localStorage.removeItem("Access");
        localStorage.removeItem("refresh");
        
        // Trigger logout in UserContext
        window.dispatchEvent(new CustomEvent('tokenRefreshFailed'));
        
        return Promise.reject(err);
      }
    }
    
    return Promise.reject(error);
  }
);


// --- AUTHENTICATION APIs ---
export const userLogin = (data) =>
  publicApi.post(`/auth/token/`, data);

export const userRegistration = (data) =>
  publicApi.post(`/otp/send-otp/`, data);

export const optVerify = (data) =>
  publicApi.post(`/otp/verify-otp/`, data);


// --- STORE APIs ---
export const mainCategories = () => publicApi.get("/store/categories/");

export const getProductById = (id) => api.get(`/store/products/${id}/`);

export const getCategoriesProduct = (id) =>
  api.get(`/store/categories/${id}/products/`);

export const getSubCategories = () => publicApi.get(`/store/subcategories/`);


// --- WISHLIST APIs ---
// The backend exposes a single endpoint for wishlist operations named
// `add-to-wishlist/`. It accepts GET to list and POST to add items.
// Use the plain axios client for listing the wishlist so that unauthenticated
// requests return 401 to the caller (and let the UI decide how to handle it)
// instead of triggering the token-refresh + redirect flow in the `api`
// instance.
export const getWishlist = () => api.get('/store/wishlist/');

export const addToWishlist = (data) => api.post('/store/wishlist/add-to-wishlist/', data);

// Deleting an item may use a different path on the backend. We'll
// attempt to call a remove endpoint, but the frontend should tolerate
// a 404 and update local state optimistically.
export const deleteWishlistProduct = (id) => api.delete(`/store/wishlist/remove/${id}/`);


// --- LABS APIs ---
// Featured lab tests (no auth required)
export const getFeaturedLabTests = () => publicApi.get("/labs/featured/");

// All lab tests/services (auth required)
export const getLabServices = () => api.get("/labs/services/");
export const getLabServiceById = (id) => api.get(`/labs/services/${id}/`);

// Available time slots (auth required)
export const getAvailableTimeSlots = (serviceId, date) => 
  api.get(`/labs/slots/available/?service_id=${serviceId}&date=${date}`);

// Lab bookings (auth required)
export const createLabBooking = (bookingData) => api.post("/labs/bookings/create/", bookingData);
export const getUserLabBookings = () => api.get("/labs/bookings/");
export const getLabBookingById = (id) => api.get(`/labs/bookings/${id}/`);
export const cancelLabBooking = (id) => api.patch(`/labs/bookings/${id}/cancel/`);

// Legacy API functions (keeping for backward compatibility)
export const getLabTests = () => api.get("/labs/tests/");
export const getLabTestById = (id) => api.get(`/labs/tests/${id}/`);
export const getLabOffers = () => api.get("/labs/offers/");
export const getLabs = () => api.get("/labs/");


export default api;