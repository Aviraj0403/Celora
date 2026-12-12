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
import WhyChooseUs from "./WhyChooseUs";
import Reveal from "../../components/Reveal";
import RecentlyViewed from "./RecentlyViewed";
import usePageMeta from "../../hooks/usePageMeta";

function Home() {
  const location = useLocation();
  usePageMeta({
    title: "Celora Cosmetics — Everyday Care. Elevated.",
    description:
      "Shop makeup, lips, skincare, haircare and fragrance online at Celora Cosmetics, a luxury cosmetics store for every skin tone, delivering in India.",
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
    if (target && target.offsetParent === null && location.hash === "#categories") {
      target = document.querySelector("#mobile-categories");
    }
    if (!target) return;
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [location.hash]);

  return (
    <div className="min-h-screen">
      {/* Mobile story-style beauty categories right at top */}
      <div id="mobile-categories" className="md:hidden scroll-mt-16 bg-white/80 backdrop-blur-sm border-b border-primary-100/60">
        <MobileCategorySection />
      </div>

      {/* Luxury Hero Showcase + Service Promise Strip */}
      <div className="mx-auto max-w-[1920px]">
        <BannerSlider />
      </div>

      {/* Desktop Category Rail */}
      <div className="hidden md:block celora-container pt-6 pb-3">
        <CategorySlider />
      </div>

      {/* Product Discovery First */}
      <section className="mt-3 bg-white/85 backdrop-blur-sm border-y border-primary-100/70 py-6 sm:py-10 shadow-[0_1px_24px_-12px_rgba(232,0,113,0.08)]">
        <div className="celora-container">
          <BestsellerSection />
        </div>
      </section>

      <section className="py-6 sm:py-10 bg-gradient-to-b from-primary-50/35 via-transparent to-secondary-50/35">
        <div className="celora-container">
          <HomeNewArrivals />
        </div>
      </section>

      <section className="bg-white/85 backdrop-blur-sm border-y border-secondary-200/60 py-6 sm:py-10 shadow-[0_1px_24px_-12px_rgba(197,155,94,0.12)]">
        <div className="celora-container">
          <ComboSection />
        </div>
      </section>

      {/* Personalized Recently Viewed */}
      <div className="celora-container pt-6 sm:pt-10">
        <RecentlyViewed />
      </div>

      {/* Editorial Brand Showcase (no coupon clutter on Home) */}
      <div className="celora-container space-y-7 pb-10 pt-6 sm:space-y-10 sm:pb-14 sm:pt-10">
        <Reveal><PromoBanner /></Reveal>
        <Reveal><BeautyHighlightSection /></Reveal>
        <Reveal><WhyChooseUs /></Reveal>
      </div>
    </div>
  );
}

export default Home;
