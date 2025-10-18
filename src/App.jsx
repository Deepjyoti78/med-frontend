import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Product from './pages/Product';
import ModernHeader from './components/ModernHeader';
import Singleproduct from './components/Productdetailpage/Singleproduct';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import AdminPanel from './pages/AdminPanel';
import Footer from './components/Footer';
import CheckoutPage from './components/cartPage/CheckoutPage';
import Wishlist from './pages/Wishlist';
import PaymentPage from './components/cartPage/PaymentPage';
import UserProfile from './pages/UserProfile';
import LabBooking from './pages/LabBooking';
import TestServices from './pages/TestServices';
import TestServiceDetail from './pages/TestServiceDetail';
import BookTest from './pages/BookTest';
import LabTestOffers from './components/LabTestOffers';
import CheckoutFlow from './components/CheckoutFlow';
import OrderHistory from './components/OrderHistory';
import OrderTracking from './pages/OrderTracking';
import RealtimeOrderTracking from './pages/RealtimeOrderTracking';
import AddressManagement from './components/AddressManagement';
import AddressTest from './pages/AddressTest';
import StandaloneProfile from './components/StandaloneProfile';
import BackendConnectionTest from './pages/BackendConnectionTest';
import ProductDiagnostic from './pages/ProductDiagnostic';
import ErrorBoundary from './components/ErrorBoundary';
import { WishlistProvider } from './context/Wishlistcontext';
import { DataProvider } from './context/Datacontext';
import { CartProvider } from './context/Cartcontext';
import { CouponProvider } from './context/CouponContext';
import { LabProvider } from './context/LabContext';
import { UserProvider } from './context/UserContext';
import { TrackingProvider } from './context/TrackingContext';
import CartNotification from './components/CartNotification';
import { useCart } from './context/Cartcontext';

// Cart Notification Wrapper Component
const CartNotificationWrapper = () => {
  const { notification, hideNotification } = useCart();
  
  return (
    <CartNotification
      show={notification.show}
      productName={notification.productName}
      type={notification.type}
      onClose={hideNotification}
    />
  );
};

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  
  useEffect(() => {
    // Force scroll to top immediately
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    
    // Also try after a delay to handle async loading
    const timeoutId = setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }, 100);
    
    return () => clearTimeout(timeoutId);
  }, [pathname]);
  
  return null;
};

const AppContent = ({ geolocation, isLocationLoading }) => {
  const location = useLocation();
  const hideFooterRoutes = ["/CheckoutPage", "/PaymentPage"];
  const shouldHideFooter = hideFooterRoutes.includes(location.pathname);

  // Show loading state only if we're on a route that needs geolocation and it's still loading
  if (isLocationLoading && location.pathname === "/CheckoutPage") {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading location data...</p>
        </div>
      </div>
    );
  }

  return (
    <div key={`app-content-${location.pathname}`}>
      <ScrollToTop />
      <ModernHeader />
      <CartNotificationWrapper />
      <Routes key={location.pathname}>
        <Route path="/" element={
          <ErrorBoundary key="home">
            <Home />
          </ErrorBoundary>
        } />
        <Route path="/product" element={
          <ErrorBoundary key="product">
            <Product />
          </ErrorBoundary>
        } />
        <Route path="/product/:id" element={
          <ErrorBoundary key="singleproduct">
            <Singleproduct />
          </ErrorBoundary>
        } />
        <Route path="/cart" element={
          <ErrorBoundary key="cart">
            <Cart />
          </ErrorBoundary>
        } />
        {/* Login routes removed - using profile page instead */}
        <Route path="/CheckoutPage" element={<CheckoutPage geoLocation={geolocation} />} />
        <Route path="/checkout" element={
          <ErrorBoundary key="checkout">
            <Checkout />
          </ErrorBoundary>
        } />
        <Route path="/order-success" element={
          <ErrorBoundary key="order-success">
            <OrderSuccess />
          </ErrorBoundary>
        } />
        <Route path="/admin" element={
          <ErrorBoundary key="admin">
            <AdminPanel />
          </ErrorBoundary>
        } />
        <Route path="/wishlist" element={
          <ErrorBoundary key="wishlist">
            <Wishlist />
          </ErrorBoundary>
        } />
        <Route path="/PaymentPage" element={<PaymentPage key="payment" />} />
        <Route path="/profile" element={
          <ErrorBoundary key="profile">
            <UserProfile />
          </ErrorBoundary>
        } />
        <Route path="/profile-standalone" element={<StandaloneProfile key="profile-standalone" />} />
        <Route path="/connection-test" element={
          <ErrorBoundary key="connection-test">
            <BackendConnectionTest />
          </ErrorBoundary>
        } />
        <Route path="/test-services" element={
          <ErrorBoundary key="test-services">
            <TestServices />
          </ErrorBoundary>
        } />
        <Route path="/test-services/:id" element={
          <ErrorBoundary key="test-service-detail">
            <TestServiceDetail />
          </ErrorBoundary>
        } />
        <Route path="/book-test" element={
          <ErrorBoundary key="book-test">
            <BookTest />
          </ErrorBoundary>
        } />
        <Route path="/lab-booking" element={
          <ErrorBoundary key="lab-booking">
            <LabBooking />
          </ErrorBoundary>
        } />
        <Route path="/checkout-flow" element={
          <ErrorBoundary key="checkout-flow">
            <CheckoutFlow />
          </ErrorBoundary>
        } />
        <Route path="/orders" element={
          <ErrorBoundary key="orders">
            <OrderHistory />
          </ErrorBoundary>
        } />
        <Route path="/track-order/:orderId" element={
          <ErrorBoundary key="track-order">
            <RealtimeOrderTracking />
          </ErrorBoundary>
        } />
        <Route path="/addresses" element={
          <ErrorBoundary key="addresses">
            <AddressManagement />
          </ErrorBoundary>
        } />
        <Route path="/address-test" element={
          <ErrorBoundary key="address-test">
            <AddressTest />
          </ErrorBoundary>
        } />
        
        <Route path="/backend-test" element={
          <ErrorBoundary key="backend-test">
            <BackendConnectionTest />
          </ErrorBoundary>
        } />
        
        <Route path="/product-diagnostic" element={
          <ErrorBoundary key="product-diagnostic">
            <ProductDiagnostic />
          </ErrorBoundary>
        } />
        
        {/* Catch-all route for any undefined routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!shouldHideFooter && <Footer />} {/* 👈 condition applied */}
    </div>
  );
};

const App = () => {
  const [geolocation, setGeoLocation] = useState(null);
  const [isLocationLoading, setIsLocationLoading] = useState(false);

  const getLocation = async () => {
    if ("geolocation" in navigator) {
      setIsLocationLoading(true);
      
      const options = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      };
      
      navigator.geolocation.getCurrentPosition(async pos => {
        const { latitude, longitude } = pos.coords;
        console.log('📍 Location obtained:', latitude, longitude);
        
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`;

        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error('Failed to fetch location data');
          const data = await res.json();
          
          if (data && data.address) {
            console.log('📍 Location data fetched:', data.address);
            setGeoLocation(data.address);
          } else {
            console.log('📍 No address data available');
            setGeoLocation(null);
          }
        } catch (error) {
          console.error("Error fetching location data:", error);
          setGeoLocation(null);
        } finally {
          setIsLocationLoading(false);
        }
      }, (error) => {
        // Handle different geolocation errors gracefully
        if (error.code === 1) {
          console.log("📍 Geolocation permission denied by user");
        } else if (error.code === 2) {
          console.log("📍 Geolocation position unavailable");
        } else if (error.code === 3) {
          console.log("📍 Geolocation request timed out");
        } else {
          console.log("📍 Geolocation error:", error.message);
        }
        setIsLocationLoading(false);
        setGeoLocation(null);
      }, options);
    } else {
      console.log("Geolocation not supported by this browser");
      setIsLocationLoading(false);
      setGeoLocation(null);
    }
  };

  useEffect(() => {
    getLocation();
  }, []);

          return (
            <BrowserRouter>
              <UserProvider key="user-provider">
                <DataProvider key="data-provider">
                  <CartProvider key="cart-provider">
                    <CouponProvider key="coupon-provider">
                      <WishlistProvider key="wishlist-provider">
                        <LabProvider key="lab-provider">
                          <TrackingProvider key="tracking-provider">
                            <AppContent geolocation={geolocation} isLocationLoading={isLocationLoading} />
                          </TrackingProvider>
                        </LabProvider>
                      </WishlistProvider>
                    </CouponProvider>
                  </CartProvider>
                </DataProvider>
              </UserProvider>
            </BrowserRouter>
          );
};

export default App;
