import React from "react";
import useStoreModule from "../../hooks/useStoreModule";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { getPromoBanners } from "../../services/promoBannerApi";
import fragranceBanner from "../../image/celora/scent-1.jpg";

const featuredBanner = {
  _id: "celora-featured",
  bannerImage: fragranceBanner,
  title: "Find your signature scent.",
  featured: true,
};

function PromoBannerInner() {
  const [promoBanners, setPromoBanners] = useState([featuredBanner]);
  const [current, setCurrent] = useState(0);
  const [interacting, setInteracting] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchBanners = async () => {
      try {
        const data = await getPromoBanners();
        const banners = data?.promoBanners || data;
        if (active && Array.isArray(banners)) {
          setPromoBanners([featuredBanner, ...banners.filter((banner) => banner?.bannerImage && banner._id !== featuredBanner._id)]);
        }
      } catch {
        // The featured collection remains available when promotions cannot load.
      }
    };
    fetchBanners();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (promoBanners.length < 2 || interacting || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = setInterval(() => setCurrent((previous) => (previous + 1) % promoBanners.length), 6500);
    return () => clearInterval(interval);
  }, [promoBanners.length, interacting]);

  const moveSlide = (direction) => setCurrent((previous) => (previous + direction + promoBanners.length) % promoBanners.length);

  return (
    <section id="promo-banner" className="bg-brand-bg px-3 py-5 sm:px-6 lg:px-5" aria-label="Celora promotions">
      <div className="relative mx-auto w-full overflow-hidden rounded-xl border border-[#a4769133] bg-[#3a1430] [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-[#dac09b]"
        role="region" aria-roledescription="carousel" aria-label="Featured promotions"
        onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
        onFocusCapture={() => setInteracting(true)}
        onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}>
        <div className="flex transition-transform duration-700 ease-in-out motion-reduce:transition-none" style={{ transform: `translateX(-${current * 100}%)` }}>
          {promoBanners.map((banner, index) => (
            <div key={banner._id || index} className="relative h-[200px] w-full shrink-0 sm:h-[240px] md:h-[280px] lg:h-[320px] xl:h-[340px]"
              role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${promoBanners.length}`} aria-hidden={index !== current} inert={index !== current ? true : undefined}>
              <img src={banner.bannerImage} alt={banner.featured ? "A glass perfume bottle and two small jars casting long shadows on a golden background" : banner.title || `Promotion ${index + 1}`} className={banner.featured ? "absolute inset-y-0 right-0 h-full w-[44%] object-cover object-[50%_48%]" : "h-full w-full object-cover object-[65%_center] sm:object-center"} loading="lazy" />
              {banner.featured && (
                <>
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,#3a1430_0%,#3a1430_52%,#3a143000_74%)]" />
                  <div className="absolute inset-y-0 left-[6%] flex w-[72%] flex-col justify-center py-5 sm:w-[56%] lg:left-[7%] lg:w-[48%]">
                    <p className="mb-2 flex items-center gap-2 text-[11px] font-medium tracking-[.2em] text-[#d5b88f] sm:mb-3 sm:text-[11px]"><Sparkles className="size-3 sm:size-4" aria-hidden="true" />THE FRAGRANCE EDIT</p>
                    <h2 className="font-serif text-[25px] font-normal leading-[1.08] tracking-tight text-[#fbe4de] sm:text-4xl lg:text-[48px]">Find your<br /><em className="font-normal text-[#d4b68c]">signature scent.</em></h2>
                    <p className="mt-2 max-w-[290px] text-[11px] leading-relaxed text-[#f3dce5cc] sm:mt-3 sm:max-w-[370px] sm:text-xs lg:text-sm">Fresh, floral or warm. Choose the one that feels like you.</p>
                    <Link to="/#categories" className="mt-3 inline-flex w-fit items-center gap-4 border-b border-[#d1b18499] pb-1 text-[11px] font-medium text-[#e1ccae] transition-colors hover:border-[#fddad1] hover:text-[#fddad1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#dac09b] sm:mt-4 sm:text-xs lg:mt-5">Shop by category<ArrowUpRight className="size-3.5" aria-hidden="true" /></Link>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        {promoBanners.length > 1 && (
          <>
            <button type="button" onClick={() => moveSlide(-1)} aria-label="Previous promotion" className="absolute left-2 top-1/2 hidden size-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/25 text-[#e1ccae] backdrop-blur transition hover:bg-black/50 md:flex"><ChevronLeft size={18} /></button>
            <button type="button" onClick={() => moveSlide(1)} aria-label="Next promotion" className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/25 text-[#e1ccae] backdrop-blur transition hover:bg-black/50"><ChevronRight size={18} /></button>
            <div className="absolute bottom-1.5 right-4 flex items-center gap-1.5 sm:bottom-3">
              {promoBanners.map((banner, index) => (
                <button key={banner._id || index} type="button" onClick={() => setCurrent(index)} aria-label={`Show promotion ${index + 1}`} aria-current={index === current ? "true" : undefined} className="grid h-5 min-w-5 cursor-pointer place-items-center">
                  <span className={`h-1.5 rounded-full transition-all motion-reduce:transition-none ${index === current ? "w-6 bg-[#d4b68c]" : "w-1.5 bg-white/50"}`} />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

// The banners module may be switched off for a store: then nothing is fetched (the API would answer 403) or shown.
export default function PromoBanner() {
  const { enabled } = useStoreModule("banners");
  return enabled ? <PromoBannerInner /> : null;
}
