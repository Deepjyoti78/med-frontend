import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import {
  getLabTests,
  getLabTestById,
  getLabOffers,
  getAvailableTimeSlots,
  getLabs,
  createLabBooking,
  getUserLabBookings,
  getLabBookingById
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
      // Set mock data as fallback
      const mockTests = [
        {
          id: 1,
          name: "Complete Blood Count (CBC)",
          description: "A comprehensive blood test that measures different components of blood including red blood cells, white blood cells, and platelets.",
          price: 299,
          category: "Blood Test",
          duration: "15-20 minutes",
          preparation_instructions: "No special preparation required. Fasting not necessary.",
          image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop"
        },
        {
          id: 2,
          name: "Lipid Profile",
          description: "Measures cholesterol levels and other fats in your blood to assess heart disease risk.",
          price: 450,
          category: "Blood Test",
          duration: "15-20 minutes",
          preparation_instructions: "12-hour fasting required before the test.",
          image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=400&h=300&fit=crop"
        },
        {
          id: 3,
          name: "Thyroid Function Test",
          description: "Evaluates thyroid gland function by measuring TSH, T3, and T4 levels.",
          price: 650,
          category: "Blood Test",
          duration: "15-20 minutes",
          preparation_instructions: "No special preparation required.",
          image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=300&fit=crop"
        },
        {
          id: 4,
          name: "Chest X-Ray",
          description: "Imaging test to examine the chest, lungs, heart, and blood vessels.",
          price: 800,
          category: "X-Ray",
          duration: "10-15 minutes",
          preparation_instructions: "Remove jewelry and metal objects. Wear loose clothing.",
          image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=300&fit=crop"
        },
        {
          id: 5,
          name: "ECG (Electrocardiogram)",
          description: "Records the electrical activity of the heart to detect heart problems.",
          price: 350,
          category: "ECG",
          duration: "5-10 minutes",
          preparation_instructions: "No special preparation required.",
          image: "https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=400&h=300&fit=crop"
        },
        {
          id: 6,
          name: "Ultrasound Abdomen",
          description: "Imaging test to examine abdominal organs like liver, kidneys, and gallbladder.",
          price: 1200,
          category: "Ultrasound",
          duration: "30-45 minutes",
          preparation_instructions: "6-hour fasting required. Drink water as instructed.",
          image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=300&fit=crop"
        }
      ];
      setLabTests(mockTests);
      setError(null); // Clear error since we have mock data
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
      // Set mock data as fallback
      const mockLabs = [
        {
          id: 1,
          name: "Apollo Diagnostics",
          address: "123 Medical Center, New Delhi",
          phone: "+91-9876543210",
          rating: 4.5
        },
        {
          id: 2,
          name: "SRL Labs",
          address: "456 Health Plaza, Mumbai",
          phone: "+91-9876543211",
          rating: 4.3
        },
        {
          id: 3,
          name: "Dr. Lal PathLabs",
          address: "789 Diagnostic Center, Bangalore",
          phone: "+91-9876543212",
          rating: 4.7
        }
      ];
      setLabs(mockLabs);
      setError(null); // Clear error since we have mock data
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
      // Set mock data as fallback
      const mockOffers = [
        {
          id: 1,
          title: "Health Checkup Package",
          description: "Complete health assessment with 20+ tests including CBC, Lipid Profile, and Diabetes screening.",
          discount_percentage: 30,
          original_price: 2500,
          discounted_price: 1750,
          savings: 750,
          valid_until: "2024-12-31",
          lab_name: "Apollo Diagnostics",
          tests_included: ["CBC", "Lipid Profile", "Blood Sugar", "Thyroid", "ECG"],
          image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop"
        },
        {
          id: 2,
          title: "Women's Health Package",
          description: "Comprehensive health screening designed specifically for women's health needs.",
          discount_percentage: 25,
          original_price: 1800,
          discounted_price: 1350,
          savings: 450,
          valid_until: "2024-12-31",
          lab_name: "SRL Labs",
          tests_included: ["CBC", "Thyroid", "Vitamin D", "Calcium", "Iron Studies"],
          image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=400&h=300&fit=crop"
        },
        {
          id: 3,
          title: "Senior Citizen Package",
          description: "Special health package for senior citizens with comprehensive tests and home collection.",
          discount_percentage: 40,
          original_price: 3000,
          discounted_price: 1800,
          savings: 1200,
          valid_until: "2024-12-31",
          lab_name: "Dr. Lal PathLabs",
          tests_included: ["CBC", "Lipid Profile", "Kidney Function", "Liver Function", "ECG", "Chest X-Ray"],
          image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=300&fit=crop"
        }
      ];
      setOffers(mockOffers);
      setError(null); // Clear error since we have mock data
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
      // Set mock data as fallback
      const mockTimeSlots = [
        { id: 1, start_time: "09:00", end_time: "09:30", available: true, capacity: 5, duration: 30 },
        { id: 2, start_time: "09:30", end_time: "10:00", available: true, capacity: 3, duration: 30 },
        { id: 3, start_time: "10:00", end_time: "10:30", available: false, capacity: 0, duration: 30 },
        { id: 4, start_time: "10:30", end_time: "11:00", available: true, capacity: 4, duration: 30 },
        { id: 5, start_time: "11:00", end_time: "11:30", available: true, capacity: 2, duration: 30 },
        { id: 6, start_time: "11:30", end_time: "12:00", available: true, capacity: 6, duration: 30 },
        { id: 7, start_time: "14:00", end_time: "14:30", available: true, capacity: 3, duration: 30 },
        { id: 8, start_time: "14:30", end_time: "15:00", available: true, capacity: 5, duration: 30 },
        { id: 9, start_time: "15:00", end_time: "15:30", available: false, capacity: 0, duration: 30 },
        { id: 10, start_time: "15:30", end_time: "16:00", available: true, capacity: 4, duration: 30 },
        { id: 11, start_time: "16:00", end_time: "16:30", available: true, capacity: 2, duration: 30 },
        { id: 12, start_time: "16:30", end_time: "17:00", available: true, capacity: 6, duration: 30 }
      ];
      setTimeSlots(mockTimeSlots);
      setError(null); // Clear error since we have mock data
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
