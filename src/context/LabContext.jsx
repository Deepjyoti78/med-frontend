import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  getLabTests,
  getLabTestById,
  getLabOffers,
  getAvailableTimeSlots,
  getLabs,
  createLabBooking,
  getUserLabBookings,
  getLabBookingById,
  getFeaturedLabTests,
  getLabServices,
  getLabServiceById
} from "./ApiService";

export const LabContext = createContext(null);

export const LabProvider = ({ children }) => {
  const [labTests, setLabTests] = useState([]);
  const [labs, setLabs] = useState([]);
  const [offers, setOffers] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all lab tests
  const fetchLabTests = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getLabTests();
      setLabTests(response.data.results || response.data || []);
    } catch (err) {
      console.error("Error fetching lab tests:", err);
      setError("Failed to fetch lab tests");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch all labs
  const fetchLabs = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getLabs();
      setLabs(response.data.results || response.data || []);
    } catch (err) {
      console.error("Error fetching labs:", err);
      setError("Failed to fetch labs");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch lab offers
  const fetchLabOffers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getLabOffers();
      setOffers(response.data.results || response.data || []);
    } catch (err) {
      console.error("Error fetching lab offers:", err);
      setError("Failed to fetch lab offers");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch available time slots
  const fetchTimeSlots = useCallback(async (labId, testId, date) => {
    try {
      setLoading(true);
      const response = await getAvailableTimeSlots(labId, testId, date);
      setTimeSlots(response.data.results || response.data || []);
    } catch (err) {
      console.error("Error fetching time slots:", err);
      setError("Failed to fetch time slots");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch user bookings
  const fetchUserBookings = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getUserLabBookings();
      setBookings(response.data.results || response.data || []);
    } catch (err) {
      console.error("Error fetching user bookings:", err);
      setError("Failed to fetch bookings");
    } finally {
      setLoading(false);
    }
  }, []);

  // Create a new booking
  const createBooking = useCallback(async (bookingData) => {
    try {
      setLoading(true);
      const response = await createLabBooking(bookingData);
      // Refresh bookings after successful creation
      await fetchUserBookings();
      return response.data;
    } catch (err) {
      console.error("Error creating booking:", err);
      setError("Failed to create booking");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchUserBookings]);

  // Get lab test by ID
  const getTestById = useCallback(async (id) => {
    try {
      setLoading(true);
      const response = await getLabTestById(id);
      return response.data;
    } catch (err) {
      console.error("Error fetching lab test:", err);
      // Try to find test in existing labTests data
      const foundTest = labTests.find(test => test.id === parseInt(id));
      if (foundTest) {
        setError(null);
        return foundTest;
      }
      setError("Failed to fetch lab test details");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [labTests]);

  // Get booking by ID
  const getBookingById = useCallback(async (id) => {
    try {
      setLoading(true);
      const response = await getLabBookingById(id);
      return response.data;
    } catch (err) {
      console.error("Error fetching booking:", err);
      setError("Failed to fetch booking details");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch featured lab tests (no auth required)
  const fetchFeaturedLabTests = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getFeaturedLabTests();
      console.log('✅ Featured lab tests loaded:', response.data);
      return response.data || [];
    } catch (err) {
      console.error("Error fetching featured lab tests:", err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch lab services (auth required)
  const fetchLabServices = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getLabServices();
      console.log('✅ Lab services loaded:', response.data);
      return response.data || [];
    } catch (err) {
      console.error("Error fetching lab services:", err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    // State
    labTests,
    labs,
    offers,
    timeSlots,
    bookings,
    loading,
    error,
    
    // Actions
    fetchLabTests,
    fetchLabs,
    fetchLabOffers,
    fetchTimeSlots,
    fetchUserBookings,
    createBooking,
    getTestById,
    getBookingById,
    clearError,
    
    // New API functions
    fetchFeaturedLabTests,
    fetchLabServices,
  };

  return (
    <LabContext.Provider value={value}>
      {children}
    </LabContext.Provider>
  );
};

export const useLab = () => {
  const context = useContext(LabContext);
  if (!context) {
    throw new Error("useLab must be used within a LabProvider");
  }
  return context;
};
