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
    if (target && target.offsetParent === null && location.hash === "#categories") {
      target = document.querySelector("#mobile-categories");
    }
    if (!target) return;
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Mobile story-style beauty categories right at top */}
      <div id="mobile-categories" className="md:hidden scroll-mt-16">
        <MobileCategorySection />
      </div>

      {/* Hero Showcase + Service Promise Strip */}
      <div className="mx-auto max-w-[1920px]">
        <BannerSlider />
      </div>

      {/* Desktop Category Rail */}
      <div className="hidden md:block celora-container pt-6 pb-2">
        <CategorySlider />
      </div>

      {/* Product Discovery First — Shoppers immediately see curated beauty products */}
      <section className="mt-4 bg-surface border-y border-border/70 py-7 sm:py-9">
        <div className="celora-container">
          <BestsellerSection />
        </div>
      </section>

      <section className="py-7 sm:py-9">
        <div className="celora-container">
          <HomeNewArrivals />
        </div>
      </section>

      <section className="bg-surface border-y border-border/70 py-7 sm:py-9">
        <div className="celora-container">
          <ComboSection />
        </div>
      </section>

      {/* Personalized Recently Viewed */}
      <div className="celora-container pt-7 sm:pt-9">
        <RecentlyViewed />
      </div>

      {/* Coupons, Promotional Spotlight & Brand Story — placed below product rails so they support rather than block discovery */}
      <div className="celora-container space-y-8 pb-12 pt-7 sm:space-y-10 sm:pb-14 sm:pt-9">
        <Reveal><OffersStrip /></Reveal>
        <Reveal><PromoBanner /></Reveal>
        <Reveal><BeautyHighlightSection /></Reveal>
        <Reveal><WhyChooseUs /></Reveal>
      </div>
    </div>
  );
}

export default Home;
