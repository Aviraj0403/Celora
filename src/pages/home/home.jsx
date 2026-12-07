import React from "react";
import { useLocation } from "react-router-dom";
import BannerSlider from "./BannerSlider";
import CategorySlider from "./CategorySlider";
import BestsellerSection from "./BestsellerSection";
import PromoBanner from "./PromoBanner";
import ComboSection from "./ComboSection";
import ServiceStrip from "./ServiceStrip";
import HomeNewArrivals from "../HomeNewArrivals";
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
    window.requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "start" }));
  }, [location.hash]);

  return (
    <div className="min-h-screen">
      <BannerSlider />
      <CategorySlider />
      <BestsellerSection />
      <PromoBanner />
      <ComboSection />
      <HomeNewArrivals />
      <div className="border-t border-brand-text/10"><ServiceStrip /></div>
    </div>
  );
}

export default Home;
