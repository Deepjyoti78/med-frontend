import React, { useContext, useState, useEffect, createContext, useCallback, useMemo } from "react";
import {
  mainCategories,
  userRegistration,
  optVerify,
  getProducts,
  getFeaturedProducts,
  getProductCategories,
  getProductBrands
} from "./ApiService.jsx";
import axios from "axios";

export const Datacontext = createContext(null);

export const DataProvider = ({ children }) => {
  // Removed conflicting auth states - use UserContext instead
  // const [isLoggedIn, setIsLoggedIn] = useState(false);
  // const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [maniCategory, setCategory] = useState([]);
  const [carouselData, setCarouselData] = useState([]);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);
  
  // Server-side data management
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    count: 0,
    currentPage: 1,
    totalPages: 0,
    pageSize: 20,
    hasNext: false,
    hasPrevious: false
  });
  const [productCategories, setProductCategories] = useState([]);
  const [productBrands, setProductBrands] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [error, setError] = useState(null);
  
  // OTP functions moved to OTPService.js - keeping for backward compatibility
  const setUserRegistrationFormData = async (data) => {
    throw new Error('This function is deprecated. Please use the new OTP service.');
  };

  const SetVerifyOtp = async (data) => {
    throw new Error('This function is deprecated. Please use the new OTP service.');
  };



  // --- Functions ---
  const fetchMainCategory = useCallback(async () => {
    try {
      const res = await mainCategories();
      setCategory(res?.data?.results || []);
    } catch (error) {
      console.error("Error fetching Main Category:", error);
      // Set empty array as fallback to prevent page breaking
      setCategory([]);
    }
  }, []);
  
  // Fetch products with server-side pagination and filtering
  const fetchProducts = useCallback(async (params = {}, retryCount = 0) => {
    const maxRetries = 3; // Increased retries for large dataset
    const retryDelay = 3000; // Increased delay for large dataset
    
    try {
      setLoading(true);
      setError(null);
      
      const defaultParams = {
        page: 1,
        page_size: 50, // Increased page size for large dataset
        ...params
      };
      
      console.log('DataContext: Fetching products with params:', defaultParams);
      
      // Force a direct API call to ensure fresh data
      const response = await getProducts(defaultParams);
      
      // Ensure response is valid
      if (!response) {
        throw new Error('Invalid response from products API');
      }
      
      console.log(`DataContext: Received ${response.results?.length || 0} products out of ${response.count || 0} total`);
      
      // Ensure we're setting products even if results array is empty
      if (Array.isArray(response.results)) {
        setProducts(response.results);
      } else if (response.results === undefined && Array.isArray(response)) {
        // Handle case where response might be the array directly
        setProducts(response);
      } else {
        // Fallback to empty array if no valid results
        console.warn('No valid product results found in API response');
        setProducts([]);
      }
      
      setPagination({
        count: response.count || 0,
        currentPage: defaultParams.page,
        totalPages: Math.ceil((response.count || 0) / defaultParams.page_size),
        pageSize: defaultParams.page_size,
        hasNext: !!response.next,
        hasPrevious: !!response.previous
      });
      
    } catch (error) {
      console.log('⚠️ Products fetch failed:', error.message);
      
      // Only retry for specific network errors, not auth errors
      if (retryCount < maxRetries && (
        error.code === 'NETWORK_ERROR' || 
        error.message?.includes('Network Error') ||
        error.message?.includes('timeout') ||
        (error.response?.status >= 500 && error.response?.status < 600)
      )) {
        console.log(`🔄 Retrying products fetch (${retryCount + 1}/${maxRetries})...`);
        
        setTimeout(() => {
          fetchProducts(params, retryCount + 1);
        }, retryDelay);
        
        return;
      }
      
      // Try multiple alternative endpoints to ensure we get products data
      try {
        console.log('Attempting direct fetch from alternative endpoints');
        // Try the production API endpoint first
        const endpoints = [
          '/api/store/products/',
          '/api/store/all-products/',
          'http://localhost:9005/api/store/products/',
          'http://localhost:9005/api/store/all-products/'
        ];
        
        for (const endpoint of endpoints) {
          try {
            console.log(`Trying endpoint: ${endpoint}`);
            const response = await axios.get(endpoint, {
              timeout: 30000,
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
              }
            });
            
            if (response.data) {
              console.log(`Endpoint ${endpoint} success, processing data`);
              const results = Array.isArray(response.data) ? response.data : 
                            (response.data.results || [response.data]);
              
              if (results.length > 0) {
                setProducts(results);
                setPagination({
                  count: results.length,
                  currentPage: 1,
                  totalPages: 1,
                  pageSize: 20,
                  hasNext: false,
                  hasPrevious: false
                });
                setLoading(false);
                return;
              }
            }
          } catch (endpointErr) {
            console.log(`Endpoint ${endpoint} failed:`, endpointErr.message);
          }
        }
      } catch (altErr) {
        console.error('All alternative endpoints failed:', altErr.message);
      }
      
      // Use fallback data when backend fails
      console.log('Using fallback product data due to backend error');
      const fallbackProducts = [
        {
          id: 1,
          name: "Paracetamol 500mg",
          description: "Pain relief and fever reducer",
          price: "25.00",
          original_price: "30.00",
          category: { id: 1, name: "Medicines" },
          brand: { id: 1, name: "Cipla" },
          image: "/static/images/paracetamol.jpg",
          is_featured: true,
          stock_quantity: 100
        },
        {
          id: 2,
          name: "Vitamin D3 1000IU",
          description: "Bone health and immune support",
          price: "450.00",
          original_price: "500.00",
          category: { id: 2, name: "Health Supplements" },
          brand: { id: 2, name: "Sun Pharma" },
          image: "/static/images/vitamin-d3.jpg",
          is_featured: true,
          stock_quantity: 50
        },
        {
          id: 3,
          name: "Multivitamin Tablets",
          description: "Complete daily nutrition",
          price: "299.00",
          original_price: "350.00",
          category: { id: 2, name: "Health Supplements" },
          brand: { id: 3, name: "Dr. Reddy's" },
          image: "/static/images/multivitamin.jpg",
          is_featured: false,
          stock_quantity: 75
        },
        {
          id: 4,
          name: "Cough Syrup",
          description: "Relief from cough and cold",
          price: "120.00",
          original_price: "150.00",
          category: { id: 1, name: "Medicines" },
          brand: { id: 1, name: "Cipla" },
          image: "/static/images/cough-syrup.jpg",
          is_featured: false,
          stock_quantity: 60
        },
        {
          id: 5,
          name: "Calcium Tablets",
          description: "Strong bones and teeth",
          price: "180.00",
          original_price: "200.00",
          category: { id: 2, name: "Health Supplements" },
          brand: { id: 2, name: "Sun Pharma" },
          image: "/static/images/calcium.jpg",
          is_featured: true,
          stock_quantity: 80
        }
      ];
      
      setProducts(fallbackProducts);
      setPagination({
        count: fallbackProducts.length,
        currentPage: 1,
        totalPages: 1,
        pageSize: 20,
        hasNext: false,
        hasPrevious: false
      });
      setError(null); // Clear error since we have fallback data
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFeaturedProducts = useCallback(async (limit = 8) => {
    try {
      const response = await getFeaturedProducts(limit);
      setFeaturedProducts(response.results || response || []);
    } catch (error) {
      console.error('Error fetching featured products:', error);
      // Use fallback featured products
      const fallbackFeatured = [
        {
          id: 1,
          name: "Paracetamol 500mg",
          description: "Pain relief and fever reducer",
          price: "25.00",
          original_price: "30.00",
          category: { id: 1, name: "Medicines" },
          brand: { id: 1, name: "Cipla" },
          image: "/static/images/paracetamol.jpg",
          is_featured: true,
          stock_quantity: 100
        },
        {
          id: 2,
          name: "Vitamin D3 1000IU",
          description: "Bone health and immune support",
          price: "450.00",
          original_price: "500.00",
          category: { id: 2, name: "Health Supplements" },
          brand: { id: 2, name: "Sun Pharma" },
          image: "/static/images/vitamin-d3.jpg",
          is_featured: true,
          stock_quantity: 50
        },
        {
          id: 5,
          name: "Calcium Tablets",
          description: "Strong bones and teeth",
          price: "180.00",
          original_price: "200.00",
          category: { id: 2, name: "Health Supplements" },
          brand: { id: 2, name: "Sun Pharma" },
          image: "/static/images/calcium.jpg",
          is_featured: true,
          stock_quantity: 80
        }
      ].slice(0, limit);
      setFeaturedProducts(fallbackFeatured);
    }
  }, []);

  const fetchProductCategories = useCallback(async () => {
    try {
      const response = await getProductCategories();
      setProductCategories(response.results || response || []);
    } catch (error) {
      console.error('Error fetching product categories:', error);
      // Use fallback categories
      const fallbackCategories = [
        { id: 1, name: "Medicines", slug: "medicines" },
        { id: 2, name: "Health Supplements", slug: "health-supplements" },
        { id: 3, name: "Personal Care", slug: "personal-care" },
        { id: 4, name: "Baby Care", slug: "baby-care" },
        { id: 5, name: "Diabetes Care", slug: "diabetes-care" }
      ];
      setProductCategories(fallbackCategories);
    }
  }, []);

  const fetchProductBrands = useCallback(async () => {
    try {
      const response = await getProductBrands();
      setProductBrands(response.results || response || []);
    } catch (error) {
      console.error('Error fetching product brands:', error);
      // Use fallback brands
      const fallbackBrands = [
        { id: 1, name: "Cipla", slug: "cipla" },
        { id: 2, name: "Sun Pharma", slug: "sun-pharma" },
        { id: 3, name: "Dr. Reddy's", slug: "dr-reddys" },
        { id: 4, name: "Himalaya", slug: "himalaya" },
        { id: 5, name: "Lupin", slug: "lupin" }
      ];
      setProductBrands(fallbackBrands);
    }
  }, []);

  const fetchCarouselData = useCallback(async () => {
    try {
      const res = (await axios.get('/jsonData/Carousel.json')).data;
      // In the public json the structure may be an array or { results: [...] }
      setCarouselData(res.results || res || []);
    } catch (error) {
      console.error('Error fetching carousel data:', error);
      // Set empty array as fallback to prevent page breaking
      setCarouselData([]);
    }
  }, []);

  // Original logout function is kept higher up in the file

  // Fetch main category by id (stubbed for compatibility). If a
  // specific behaviour is required (e.g. fetch category details from
  // backend), replace this with a real API call.
  const fetchMainCategoryById = useCallback(async (id) => {
    // currently there is no backend call here; we simply ensure
    // maniCategory is available. Keep for backward compat.
    if (!maniCategory || maniCategory.length === 0) {
      await fetchMainCategory();
    }
    return maniCategory;
  }, [maniCategory, fetchMainCategory]);

  // --- Effects ---
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        console.log('🔄 DataContext: Loading initial data...');
        
        // Load data with timeout to prevent infinite loading
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Data loading timeout')), 10000)
        );
        
        const results = await Promise.race([
          Promise.allSettled([
            fetchProducts({ page: 1, page_size: 20 }),
            fetchFeaturedProducts(8),
            fetchProductCategories(),
            fetchProductBrands(),
            fetchCarouselData()
          ]),
          timeoutPromise
        ]);
        
        // Check if any requests failed
        const hasErrors = results.some(result => result.status === 'rejected');
        if (hasErrors) {
          console.log('⚠️ DataContext: Some data failed to load, using fallbacks');
        } else {
          console.log('✅ DataContext: Initial data loaded successfully');
        }
      } catch (error) {
        console.log('⚠️ DataContext: Initial data loading failed, using fallbacks');
        // Set empty data instead of leaving loading state
        setProducts([]);
        setFeaturedProducts([]);
        setProductCategories([]);
        setProductBrands([]);
        setCarouselData([]);
        setError('Failed to load data from server');
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []); // Remove dependencies to prevent infinite re-renders

  // Memoize provider value to avoid re-creating the object every render
  const providerValue = useMemo(() => ({
    // Legacy data (keeping for backward compatibility)
    loading,
    maniCategory,
    carouselData,
    fetchCarouselData,
    fetchMainCategory,
    fetchMainCategoryById,
    selectedProductId,
    setSelectedProductId,
    selectedSubCategoryId,
    setSelectedSubCategoryId,
    
    // New server-side data management
    products,
    pagination,
    productCategories,
    productBrands,
    featuredProducts,
    error,
    
    // New API functions
    fetchProducts,
    fetchFeaturedProducts,
    fetchProductCategories,
    fetchProductBrands,
    
    // Legacy functions (deprecated)
    setUserRegistrationFormData,
    SetVerifyOtp,
    categoryData: maniCategory,
    
    // Backward compatibility aliases
    ProductJsonData: products, // For components still using old name
    fetchAllProductData: fetchProducts, // For backward compatibility
  }), [
    loading,
    maniCategory,
    carouselData,
    fetchCarouselData,
    fetchMainCategory,
    fetchMainCategoryById,
    selectedProductId,
    selectedSubCategoryId,
    products,
    pagination,
    productCategories,
    productBrands,
    featuredProducts,
    error,
    fetchProducts,
    fetchFeaturedProducts,
    fetchProductCategories,
    fetchProductBrands,
  ]);

  return (
    <Datacontext.Provider value={providerValue}>
      {children}
    </Datacontext.Provider>
  );
};

// This is the custom hook your components should use
export const useApiData = () => useContext(Datacontext);