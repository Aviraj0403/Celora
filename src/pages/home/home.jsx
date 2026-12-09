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
import Reveal from "../../components/Reveal";
import OffersStrip from "./OffersStrip";
import RecentlyViewed from "./RecentlyViewed";
import usePageMeta from "../../hooks/usePageMeta";

function Home() {
  const location = useLocation();
  usePageMeta({
    title: "Celora - Glow, in your own shade.",
    description:
      "Shop makeup, lips, skincare, haircare and fragrance online at Celora, a beauty store for every skin tone, delivering in India.",
    canonical: "/",
    image: "/og-image.jpg",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Celora",
      url: typeof window !== "undefined" ? window.location.origin : undefined,
      logo: "/logo.svg",
    },
  });

  React.useEffect(() => {
    if (!location.hash) return;
    let target = null;
    try {
      target = document.querySelector(location.hash);
    } catch {
      return;
    }
    // On phones the desktop category block is hidden: point the link at the round category row instead.
    if (target && target.offsetParent === null && location.hash === "#categories") target = document.querySelector("#mobile-categories");
    if (!target) return;
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-brand-bg">
      <FloatingNewArrival />
      <div id="mobile-categories" className="md:hidden scroll-mt-16"><MobileCategorySection /></div>
      <div className="mx-auto max-w-[1920px]">
        <BannerSlider />
      </div>

      {/* Category & Merchandising Rails */}
      <div className="celora-container space-y-8 pb-10 pt-6 sm:space-y-10 sm:pb-12 sm:pt-8 lg:space-y-12">
        {/* Phones already have the round category row at the top, so this block is for larger screens only */}
        <div className="hidden md:block"><CategorySlider /></div>
        <Reveal><OffersStrip /></Reveal>
        <Reveal><BestsellerSection /></Reveal>
        <Reveal><PromoBanner /></Reveal>
        <Reveal><HomeNewArrivals /></Reveal>
        <Reveal><RecentlyViewed /></Reveal>
        <Reveal><ComboSection /></Reveal>
        <Reveal><WhyChooseUs /></Reveal>
        <Reveal><BeautyHighlightSection /></Reveal>
      </div>
    </div>
  );
}

export default Home;
