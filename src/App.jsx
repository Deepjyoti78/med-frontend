import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Product from './pages/Product';
import Header from './components/Header';
import Singleproduct from './components/Productdetailpage/Singleproduct';
import Cart from './pages/Cart';
import LoginPage from './components/Login/LoginPage';
import Footer from './components/Footer';
import CheckoutPage from './components/cartPage/CheckoutPage';
import Wishlist from './pages/Wishlist';
import PaymentPage from './components/cartPage/PaymentPage';
import UserProfile from './pages/UserProfile';
import ProtectedRoute from './components/common/ProtectedRoute';
import LabBooking from './pages/LabBooking';
import TestServices from './pages/TestServices';
import TestServiceDetail from './pages/TestServiceDetail';
import BookTest from './pages/BookTest';
import LabTestOffers from './components/LabTestOffers';
import { WishlistProvider } from './context/Wishlistcontext';
import { DataProvider } from './context/Datacontext';
import { CartProvider } from './context/Cartcontext';
import { LabProvider } from './context/LabContext';
import { UserProvider } from './context/UserContext';

// Scroll to top on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();
  
  useEffect(() => {
    console.log('ScrollToTop: Route changed to:', pathname);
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

const AppContent = ({ geolocation }) => {
  const location = useLocation();  // 👈 yaha hook use kar
  const hideFooterRoutes = ["/LoginPage", "/CheckoutPage", "/PaymentPage"];
  const shouldHideFooter = hideFooterRoutes.includes(location.pathname);

  return (
    <>
      <ScrollToTop />
      <Header />
      <Routes>
              <Route path="/" element={<Home />} />
        <Route path="/product" element={<Product />} />
        <Route path="/product/:id" element={<Singleproduct />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/LoginPage" element={<LoginPage />} />
        <Route path="/CheckoutPage" element={<CheckoutPage geoLocation={geolocation} />} />
        <Route path="/Wishlist" element={<Wishlist />} />
        <Route path="/PaymentPage" element={<PaymentPage />} />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <UserProfile />
                    </ProtectedRoute>
                  }
                />
                <Route path="/test-services" element={<TestServices />} />
                <Route path="/test-services/:id" element={<TestServiceDetail />} />
                <Route path="/book-test" element={<BookTest />} />
                <Route
                  path="/lab-booking"
                  element={
                    <ProtectedRoute>
                      <LabBooking />
                    </ProtectedRoute>
                  }
                />
      </Routes>
      {!shouldHideFooter && <Footer />} {/* 👈 condition applied */}
    </>
  );
};

const App = () => {
  const [geolocation, setGeoLocation] = useState(null);

  const getLocation = async () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async pos => {
        const { latitude, longitude } = pos.coords;
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`;

        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error('Failed to fetch location data');
          const data = await res.json();
          setGeoLocation(data.address);
        } catch (error) {
          console.error("Error fetching location:", error);
        }
      });
    }
  };

  useEffect(() => {
    getLocation();
  }, []);

          return (
            <BrowserRouter>
              <DataProvider>
                <CartProvider>
                  <WishlistProvider>
                    <LabProvider>
                      <UserProvider>
                        <AppContent geolocation={geolocation} />
                      </UserProvider>
                    </LabProvider>
                  </WishlistProvider>
                </CartProvider>
              </DataProvider>
            </BrowserRouter>
          );
};

export default App;
