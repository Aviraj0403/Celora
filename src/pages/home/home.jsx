import React from "react";
import { useLocation } from "react-router-dom";
import BannerSlider from "./BannerSlider";
import CategorySlider from "./CategorySlider";
import BestsellerSection from "./BestsellerSection";
import PromoBanner from "./PromoBanner";
import HomeNewArrivals from "../HomeNewArrivals";

import MobileCategorySection from "../category/MobileCategorySection";
import ComboSection from "./ComboSection";
import BeautyHighlightSection from "./BeautyHighlightSection";
import FloatingNewArrival from "./FloatingNewArrival";
import WhyChooseUs from "./WhyChooseUs";
import usePageMeta from "../../hooks/usePageMeta";

function Home() {
  const location = useLocation();
  usePageMeta({
    title: "Celora - Glow, in your own shade.",
    description: "Shop makeup, lips, skincare, haircare and fragrance online at Celora, a beauty store for every skin tone, delivering in India.",
    canonical: "/",
    image: "/og-image.jpg",
    jsonLd: { "@context": "https://schema.org", "@type": "Organization", name: "Celora", url: typeof window !== "undefined" ? window.location.origin : undefined, logo: "/logo.svg" },
  });

  React.useEffect(() => {
    if (!location.hash) return;
    let target = null;
    try {
      target = document.querySelector(location.hash);
    } catch {
      return;
    }
    if (!target) return;
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-brand-bg">
      <FloatingNewArrival />
      <MobileCategorySection />
      <div className="mx-auto max-w-[1920px]">
        <BannerSlider />
      </div>
      <div className="celora-container space-y-7 pb-10 pt-5 sm:space-y-9 sm:pb-12 sm:pt-7 lg:space-y-11">
        <CategorySlider />
        <ComboSection />
        <BestsellerSection />
        <HomeNewArrivals />
        <PromoBanner />
        <WhyChooseUs />
        <BeautyHighlightSection />
      </div>
    </div>
  );
}

export default Home;
