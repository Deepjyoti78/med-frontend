import axios from "axios";

// API Base URL - Using the actual backend server URL
export const API_BASE_URL = "http://localhost:9005/api";
const API_URL = API_BASE_URL;

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000, // Increased timeout for large dataset
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

const publicApi = axios.create({
  baseURL: API_URL,
  timeout: 60000, // Increased timeout for large dataset
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken") || localStorage.getItem("Access");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Centralized response error handling
    if (error.response?.status === 401) {
      console.log('🔒 Authentication error detected in ApiService');
      console.log('🔍 Error details:', error.response?.data);
      // Only clear tokens for critical endpoints
      const criticalEndpoints = ['/auth/profile/', '/auth/logout/'];
      const isCriticalEndpoint = criticalEndpoints.some(endpoint => error.config?.url?.includes(endpoint));
      if (isCriticalEndpoint) {
        localStorage.removeItem('Access');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('userData');
      } else {
        // For non-critical endpoints, resolve with a harmless response to avoid breaking UI
        return Promise.resolve({ data: { error: 'Authentication failed' }, status: 401, statusText: 'Unauthorized' });
      }
    }
    return Promise.reject(error);
  }
);

// --- PRODUCT APIs with Server-Side Operations ---
export const getProducts = async (params = {}) => {
  const queryParams = new URLSearchParams();
  try {
    // Pagination
    queryParams.append('page', params.page || 1);
    queryParams.append('page_size', params.page_size || 20);

    // Search & filters
    if (params.search) queryParams.append('search', params.search);
    if (params.category && params.category.length) queryParams.append('category', params.category.join(','));
    if (params.brand && params.brand.length) queryParams.append('brand', params.brand.join(','));
    if (params.min_price !== undefined) queryParams.append('min_price', params.min_price);
    if (params.max_price !== undefined) queryParams.append('max_price', params.max_price);
    if (params.ordering) queryParams.append('ordering', params.ordering);

    console.log('🔍 Fetching products with params:', queryParams.toString());

    // Primary endpoint
    const resp = await publicApi.get(`/store/products/?${queryParams.toString()}`);
    return resp.data;
  } catch (err) {
    console.error('❌ getProducts failed:', err.message || err);
    if (err.response?.status === 404) {
      try {
        const fallback = await publicApi.get(`/store/all-products/?${queryParams.toString()}`);
        return fallback.data;
      } catch (e2) {
        console.error('❌ fallback getProducts failed:', e2.message || e2);
      }
    }
    return { count: 0, next: null, previous: null, results: [] };
  }
};

// --- AUTHENTICATION / CATEGORIES (compatibility wrappers) ---
export const userLogin = (data) => publicApi.post(`/auth/token/`, data);

export const userRegistration = (data) => publicApi.post(`/otp/send-otp/`, data);

export const optVerify = (data) => publicApi.post(`/otp/verify-otp/`, data);

export const mainCategories = () => publicApi.get('/store/categories/');

export const getFeaturedProducts = async (limit = 8) => {
  try {
    const response = await publicApi.get(`/store/products/featured/?limit=${limit}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching featured products:', error);
    throw error;
  }
};

export const getProductCategories = async () => {
  try {
    const response = await publicApi.get('/store/products/categories/');
    return response.data;
  } catch (error) {
    console.error('Error fetching product categories:', error);
    throw error;
  }
};

export const getProductBrands = async () => {
  try {
    const response = await publicApi.get('/store/products/brands/');
    return response.data;
  } catch (error) {
    console.error('Error fetching product brands:', error);
    throw error;
  }
};


// --- WISHLIST APIs ---
export const getWishlist = () => api.get('/store/wishlist/');
export const addToWishlist = (data) => api.post('/store/wishlist/', data);
export const deleteWishlistProduct = async (id) => {
  try {
    console.log('🗑️ API: Deleting wishlist item:', id);
    
    // Try DELETE method first
    try {
      const response = await api.delete(`/store/wishlist/${id}/`);
      console.log('✅ API: Item deleted via DELETE method');
      return response.data;
    } catch (deleteError) {
      console.log('⚠️ DELETE failed, trying POST method');
      
      // Fallback to POST method
      try {
        const response = await api.post('/store/wishlist/remove/', { id: id });
        console.log('✅ API: Item deleted via POST method');
        return response.data;
      } catch (postError) {
        console.log('⚠️ POST failed, trying PUT method');
        
        // Last fallback to PUT method
        try {
          const response = await api.put('/store/wishlist/', { 
            id: id, 
            action: 'remove' 
          });
          console.log('✅ API: Item deleted via PUT method');
          return response.data;
        } catch (putError) {
          console.log('⚠️ All API methods failed, but this is expected if backend is unavailable');
          // Don't throw error - let the frontend handle it gracefully
          return { success: false, message: 'Backend unavailable' };
        }
      }
    }
  } catch (error) {
    console.log('⚠️ API: Wishlist deletion failed (expected if backend unavailable):', error.message);
    // Don't throw error - let the frontend handle it gracefully
    return { success: false, message: 'Backend unavailable' };
  }
};


// --- ORDER APIs ---
export const placeOrder = (orderData) => api.post("/orders/place/", orderData);

// --- LABS APIs ---
export const getFeaturedLabTests = () => publicApi.get("/labs/featured/");

// Cart API Functions
export const addToCart = async (productId, quantity = 1) => {
  try {
    console.log('🛒 API: Adding to cart:', { productId, quantity });
    const response = await api.post('/store/cart/add/', {
      product_id: productId,
      quantity: quantity
    });
    console.log('✅ API: Item added to cart successfully');
    return response.data;
  } catch (error) {
    console.error('❌ API: Error adding to cart:', error);
    if (error.response?.status === 401) {
      throw new Error('Authentication required');
    }
    throw error;
  }
};

export const getCart = async () => {
  try {
    console.log('🔄 API: Fetching cart...');
    const response = await api.get('/store/cart/');
    console.log('✅ API: Cart fetched successfully:', response.data);
    return response.data;
  } catch (error) {
    // Don't log 500 errors as they're expected when backend is not available
    if (error.response?.status !== 500) {
      console.log('📡 Backend unavailable or error fetching cart, returning empty cart:', error.message);
      console.warn('⚠️ Cart fetch error:', error.message);
    }
    // Return empty cart data instead of throwing error
    return { items: [], total: 0, count: 0 };
  }
};

export const updateCartItem = async (itemId, newQuantity) => {
  try {
    console.log('🔄 API: Updating cart item:', { itemId, newQuantity });
    const response = await api.patch(`/store/cart/update/${itemId}/`, {
      quantity: newQuantity
    });
    console.log('✅ API: Cart item updated successfully');
    return response.data;
  } catch (error) {
    console.error('❌ API: Error updating cart item:', error);
    if (error.response?.status === 401) {
      throw new Error('Authentication required');
    }
    if (error.response?.status === 404) {
      throw new Error('Item not found in cart');
    }
    throw error;
  }
};

export const removeFromCart = async (itemId) => {
  try {
    console.log('🛒 API: Removing from cart:', { itemId });
    const response = await api.delete(`/store/cart/remove/${itemId}/`);
    console.log('✅ API: Item removed from cart successfully');
    return response.data;
  } catch (error) {
    console.error('❌ API: Error removing from cart:', error);
    if (error.response?.status === 401) {
      throw new Error('Authentication required');
    }
    if (error.response?.status === 404) {
      throw new Error('Item not found in cart');
    }
    throw error;
  }
};

// All lab tests/services (auth required)
export const getLabServices = () => api.get("/labs/services/");
export const getLabServiceById = (id) => api.get(`/labs/services/${id}/`);

// Available time slots (auth required)
export const getAvailableTimeSlots = (serviceId, date) => 
  api.get(`/labs/slots/available/?service_id=${serviceId}&date=${date}`);

// Lab bookings (auth required)
export const createLabBooking = (bookingData) => 
  api.post("/labs/bookings/create/", bookingData);

export const getUserLabBookings = () => api.get("/labs/bookings/");
export const getLabBookingById = (id) => api.get(`/labs/bookings/${id}/`);
export const cancelLabBooking = (id) => api.patch(`/labs/bookings/${id}/cancel/`);

// Legacy API functions (keeping for backward compatibility)
export const getLabTests = () => api.get("/labs/tests/");
export const getLabTestById = (id) => api.get(`/labs/tests/${id}/`);
export const getLabOffers = () => api.get("/labs/offers/");
export const getLabs = () => api.get("/labs/");


export default api;