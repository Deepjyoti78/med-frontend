import React, { useEffect, useState } from 'react';

// 1. IMPORT YOUR COMPONENTS AND THE API SERVICE
import ModernHero from "../components/ModernHero";
import PopularCategories from "../components/PopularCategories";
import ModernServices from "../components/ModernServices";

const Home = () => {
  // Scroll to top when component mounts (e.g., after login redirect)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="modern-home-page">
      <ModernHero />
      <PopularCategories />
      <ModernServices />
    </div>
  );
};

export default Home;