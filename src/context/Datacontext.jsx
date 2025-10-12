import React, { useContext, useState, useEffect, createContext, useCallback, useMemo } from "react";
import {
  mainCategories,
  getCategoriesProduct,
  userRegistration,
  optVerify,
  getSubCategories,
  getProductById
} from "./ApiService.jsx";
import { generateOTP, verifyOTP, clearOTP, getMockUser } from "./FakeOTPService";
import axios from "axios";

export const Datacontext = createContext(null);

export const DataProvider = ({ children }) => {
  // Removed conflicting auth states - use UserContext instead
  // const [isLoggedIn, setIsLoggedIn] = useState(false);
  // const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [maniCategory, setCategory] = useState([]);
  const [carouselData, setCarouselData] = useState([]);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [ProductJsonData, setAllProductData] = useState([]);
  
  // OTP functions moved to OTPService.js - keeping for backward compatibility
  const setUserRegistrationFormData = async (data) => {
    console.warn('setUserRegistrationFormData is deprecated. Use OTPService.sendOTP() instead.');
    throw new Error('This function is deprecated. Please use the new OTP service.');
  };

  const SetVerifyOtp = async (data) => {
    console.warn('SetVerifyOtp is deprecated. Use OTPService.verifyOTP() instead.');
    throw new Error('This function is deprecated. Please use the new OTP service.');
  };

  // Logout function removed - use UserContext logout instead
  // const logout = () => {
  //   setIsLoggedIn(false);
  //   setUserData(null);
  //   localStorage.removeItem('isLoggedIn');
  //   localStorage.removeItem('userData');
  //   localStorage.removeItem('Access');
  //   localStorage.removeItem('mobile');
  //   console.log('Datacontext: User logged out');
  // };

  // Initialize data loading
  useEffect(() => {
    // Start with loading true, will be set to false when data loading completes
    setLoading(true);
  }, []);
  // ... add any other states you need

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
  
  const fetchAllProductData = useCallback(async () => {
    try {
      const res = (await axios.get("/jsonData/Product.json")).data; // Use root-relative path
      setAllProductData(res);
    } catch (error) {
      console.log(error, "error fetching all products");
      // Set empty array as fallback to prevent page breaking
      setAllProductData([]);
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
        // Load initial data
        await Promise.all([
          fetchMainCategory(),
          fetchAllProductData(),
          fetchCarouselData()
        ]);
      } catch (error) {
        console.error('Error loading initial data:', error);
      } finally {
        // Always set loading to false after data loading attempts
        setLoading(false);
      }
    };

    loadInitialData();
  }, [fetchMainCategory, fetchAllProductData, fetchCarouselData]);

  // Memoize provider value to avoid re-creating the object every render
  const providerValue = useMemo(() => ({
    // Removed conflicting auth states - use UserContext instead
    // isLoggedIn,
    // userData,
    // setUserData,
    // logout, // Removed - use UserContext logout instead
    loading,
    maniCategory,
    // Authentication functions
    setUserRegistrationFormData,
    SetVerifyOtp,
    // Provide a component-friendly alias used across components
    categoryData: maniCategory,
    // Carousel data + fetcher used by Carousel component
    carouselData,
    fetchCarouselData,
    fetchMainCategory, // Correct name exported here
    fetchMainCategoryById,
    selectedProductId,
    setSelectedProductId,
    ProductJsonData,
    fetchAllProductData,
    setSelectedSubCategoryId,
    // Add any other values you need to share
  }), [
    // Removed conflicting auth states from dependencies
    // isLoggedIn,
    // userData,
    // setUserData,
    loading,
    maniCategory,
    carouselData,
    fetchCarouselData,
    fetchMainCategory,
    fetchMainCategoryById,
    selectedProductId,
    ProductJsonData,
    fetchAllProductData,
    setSelectedSubCategoryId,
  ]);

  return (
    <Datacontext.Provider value={providerValue}>
      {children}
    </Datacontext.Provider>
  );
};

// This is the custom hook your components should use
export const useApiData = () => useContext(Datacontext);