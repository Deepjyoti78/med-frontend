import React, { useEffect, useState } from 'react';

// 1. IMPORT YOUR COMPONENTS AND THE API SERVICE
import ModernHero from "../components/ModernHero";
import PopularCategories from "../components/PopularCategories";
import Homebanner from "../components/Homebanner";
import PromotionalBanners from "../components/PromotionalBanners";
import DailyProducts from "../components/DailyProducts";

const Home = () => {
  // Scroll to top when component mounts (e.g., after login redirect)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="modern-home-page">
      <ModernHero />
      <PopularCategories />
      <Homebanner />
      <PromotionalBanners />
      <DailyProducts />
    </div>
  );
};

export default Home;