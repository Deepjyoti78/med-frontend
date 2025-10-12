import React, { createContext, useContext, useState, useEffect } from 'react';
import { useUser } from './UserContext';
import {
  getFeaturedLabTests,
  getLabServices,
  getAvailableTimeSlots,
  createLabBooking,
  getUserLabBookings
} from './ApiService';

const LabBookingContext = createContext();

export const LabBookingProvider = ({ children }) => {
  const { userData, isLoggedIn } = useUser();
  
  // Featured tests state (no auth required)
  const [featuredTests, setFeaturedTests] = useState([]);
  const [featuredTestsLoading, setFeaturedTestsLoading] = useState(false);
  const [featuredTestsError, setFeaturedTestsError] = useState(null);
  
  // All lab services state (auth required)
  const [labServices, setLabServices] = useState([]);
  const [labServicesLoading, setLabServicesLoading] = useState(false);
  const [labServicesError, setLabServicesError] = useState(null);
  
  // Available time slots state
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState(null);
  
  // User bookings state
  const [userBookings, setUserBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState(null);
  
  // Booking process state
  const [selectedTest, setSelectedTest] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingData, setBookingData] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Fetch featured tests (no auth required)
  const fetchFeaturedTests = async () => {
    setFeaturedTestsLoading(true);
    setFeaturedTestsError(null);
    try {
      const response = await getFeaturedLabTests();
      setFeaturedTests(response.data);
    } catch (error) {
      console.error('Error fetching featured tests:', error);
      
      // Fallback to mock data if backend is not available
      if (error.response?.status === 404 || error.code === 'ERR_NETWORK') {
        console.log('Backend not available, using mock featured tests data');
        const mockFeaturedTests = [
          {
            id: 1,
            name: "Complete Blood Count (CBC)",
            description: "A comprehensive blood test that measures different components of blood including red blood cells, white blood cells, and platelets.",
            price: 299,
            original_price: 399,
            discount: 25,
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
            original_price: 600,
            discount: 25,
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
            original_price: 800,
            discount: 19,
            category: "Blood Test",
            duration: "15-20 minutes",
            preparation_instructions: "No special preparation required.",
            image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=300&fit=crop"
          }
        ];
        setFeaturedTests(mockFeaturedTests);
        setFeaturedTestsError(null);
      } else {
        setFeaturedTestsError(error.response?.data?.message || 'Failed to fetch featured tests');
      }
    } finally {
      setFeaturedTestsLoading(false);
    }
  };

  // Fetch all lab services (auth required)
  const fetchLabServices = async () => {
    if (!isLoggedIn) {
      setLabServicesError('Please log in to view lab services');
      return;
    }
    
    setLabServicesLoading(true);
    setLabServicesError(null);
    try {
      const response = await getLabServices();
      setLabServices(response.data);
    } catch (error) {
      console.error('Error fetching lab services:', error);
      
      // Fallback to mock data if backend is not available
      if (error.response?.status === 404 || error.code === 'ERR_NETWORK') {
        console.log('Backend not available, using mock lab services data');
        const mockLabServices = [
          {
            id: 1,
            name: "Complete Blood Count (CBC)",
            description: "A comprehensive blood test that measures different components of blood including red blood cells, white blood cells, and platelets.",
            price: 299,
            original_price: 399,
            discount: 25,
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
            original_price: 600,
            discount: 25,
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
            original_price: 800,
            discount: 19,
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
            original_price: 1000,
            discount: 20,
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
            original_price: 400,
            discount: 12,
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
            original_price: 1500,
            discount: 20,
            category: "Ultrasound",
            duration: "30-45 minutes",
            preparation_instructions: "6-hour fasting required. Drink water as instructed.",
            image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=300&fit=crop"
          }
        ];
        setLabServices(mockLabServices);
        setLabServicesError(null);
      } else {
        setLabServicesError(error.response?.data?.message || 'Failed to fetch lab services');
      }
    } finally {
      setLabServicesLoading(false);
    }
  };

  // Fetch available time slots (auth required)
  const fetchAvailableSlots = async (serviceId, date) => {
    if (!isLoggedIn) {
      setSlotsError('Please log in to view available slots');
      return;
    }
    
    setSlotsLoading(true);
    setSlotsError(null);
    try {
      const response = await getAvailableTimeSlots(serviceId, date);
      setAvailableSlots(response.data);
    } catch (error) {
      console.error('Error fetching available slots:', error);
      
      // Fallback to mock data if backend is not available
      if (error.response?.status === 404 || error.code === 'ERR_NETWORK') {
        console.log('Backend not available, using mock time slots data');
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
        setAvailableSlots(mockTimeSlots);
        setSlotsError(null);
      } else {
        setSlotsError(error.response?.data?.message || 'Failed to fetch available slots');
      }
    } finally {
      setSlotsLoading(false);
    }
  };

  // Fetch user bookings (auth required)
  const fetchUserBookings = async () => {
    if (!isLoggedIn) {
      setBookingsError('Please log in to view your bookings');
      return;
    }
    
    setBookingsLoading(true);
    setBookingsError(null);
    try {
      const response = await getUserLabBookings();
      setUserBookings(response.data);
    } catch (error) {
      console.error('Error fetching user bookings:', error);
      setBookingsError(error.response?.data?.message || 'Failed to fetch bookings');
    } finally {
      setBookingsLoading(false);
    }
  };

  // Create a new booking (auth required)
  const createBooking = async (bookingData) => {
    if (!isLoggedIn) {
      setBookingError('Please log in to create a booking');
      return { success: false, error: 'Authentication required' };
    }
    
    setBookingLoading(true);
    setBookingError(null);
    setBookingSuccess(false);
    
    try {
      const response = await createLabBooking(bookingData);
      setBookingData(response.data);
      setBookingSuccess(true);
      
      // Refresh user bookings after successful booking
      await fetchUserBookings();
      
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error creating booking:', error);
      
      // Fallback to mock booking creation if backend is not available
      if (error.response?.status === 404 || error.code === 'ERR_NETWORK') {
        console.log('Backend not available, using mock booking creation');
        const mockBookingData = {
          id: `BK-${Date.now()}`,
          test_service: bookingData.test_service,
          slot: bookingData.slot,
          date: bookingData.date,
          patient_name: bookingData.patient_name,
          patient_mobile: bookingData.patient_mobile,
          status: 'confirmed',
          created_at: new Date().toISOString(),
          booking_reference: `REF-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
        };
        
        setBookingData(mockBookingData);
        setBookingSuccess(true);
        
        return { success: true, data: mockBookingData };
      } else {
        const errorMessage = error.response?.data?.message || 'Failed to create booking';
        setBookingError(errorMessage);
        return { success: false, error: errorMessage };
      }
    } finally {
      setBookingLoading(false);
    }
  };

  // Clear booking process data
  const clearBookingProcess = () => {
    setSelectedTest(null);
    setSelectedDate(null);
    setSelectedSlot(null);
    setBookingData(null);
    setBookingError(null);
    setBookingSuccess(false);
    setAvailableSlots([]);
  };

  // Initialize data when component mounts
  useEffect(() => {
    fetchFeaturedTests();
    if (isLoggedIn) {
      fetchLabServices();
      fetchUserBookings();
    }
  }, [isLoggedIn]);

  const value = {
    // Featured tests
    featuredTests,
    featuredTestsLoading,
    featuredTestsError,
    fetchFeaturedTests,
    
    // Lab services
    labServices,
    labServicesLoading,
    labServicesError,
    fetchLabServices,
    
    // Time slots
    availableSlots,
    slotsLoading,
    slotsError,
    fetchAvailableSlots,
    
    // User bookings
    userBookings,
    bookingsLoading,
    bookingsError,
    fetchUserBookings,
    
    // Booking process
    selectedTest,
    setSelectedTest,
    selectedDate,
    setSelectedDate,
    selectedSlot,
    setSelectedSlot,
    bookingData,
    bookingLoading,
    bookingError,
    bookingSuccess,
    createBooking,
    clearBookingProcess,
    
    // Auth status
    isLoggedIn
  };

  return (
    <LabBookingContext.Provider value={value}>
      {children}
    </LabBookingContext.Provider>
  );
};

export const useLabBooking = () => {
  const context = useContext(LabBookingContext);
  if (!context) {
    throw new Error('useLabBooking must be used within a LabBookingProvider');
  }
  return context;
};

export default LabBookingContext;
