import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import useStoreModule from "../../hooks/useStoreModule";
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
  const touchX = useRef(null);

  useEffect(() => {
    let active = true;
    const fetchBanners = async () => {
      try {
        const data = await getPromoBanners();
        const banners = data?.promoBanners || data;
        if (active && Array.isArray(banners)) {
          // Banners the store owner uploads in the admin replace the built-in fragrance slide; it only shows while none exist.
          const uploaded = banners.filter((banner) => banner?.bannerImage && banner._id !== featuredBanner._id);
          setPromoBanners(uploaded.length ? uploaded : [featuredBanner]);
        }
      } catch {
        // The featured collection remains available when promotions cannot load.
      }
    };
    fetchBanners();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (
      promoBanners.length < 2 ||
      interacting ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const interval = setInterval(
      () => setCurrent((previous) => (previous + 1) % promoBanners.length),
      6500
    );
    return () => clearInterval(interval);
  }, [promoBanners.length, interacting]);

  const moveSlide = (direction) =>
    setCurrent(
      (previous) => (previous + direction + promoBanners.length) % promoBanners.length
    );

  return (
    <section id="promo-banner" aria-label="Celora promotions">
      <div
        className="relative mx-auto w-full overflow-hidden rounded-2xl border border-border bg-surface-plum shadow-[0_14px_34px_-12px_rgba(29,15,24,0.35)]"
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured promotions"
        onMouseEnter={() => setInteracting(true)}
        onMouseLeave={() => setInteracting(false)}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 45 && promoBanners.length > 1) moveSlide(dx < 0 ? 1 : -1);
        }}
        onFocusCapture={() => setInteracting(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
        }}
      >
        <div
          className="flex transition-transform duration-700 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {promoBanners.map((banner, index) => (
            <div
              key={banner._id || index}
              className="relative h-[210px] w-full shrink-0 sm:h-[250px] md:h-[290px] lg:h-[320px]"
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${promoBanners.length}`}
              aria-hidden={index !== current}
              inert={index !== current ? true : undefined}
            >
              {!banner.featured && (
                // Blurred copy fills the frame so banners of any shape show in full, with no crop and no empty bars.
                <img src={banner.bannerImage} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-60 blur-2xl" loading="lazy" />
              )}
              <img
                src={banner.bannerImage}
                alt={
                  banner.featured
                    ? "A glass perfume bottle and two small jars casting long shadows on a golden background"
                    : banner.title || `Promotion ${index + 1}`
                }
                className={
                  banner.featured
                    ? "absolute inset-y-0 right-0 h-full w-[48%] object-cover object-[50%_48%]"
                    : "relative h-full w-full object-contain"
                }
                loading={index === 0 ? "eager" : "lazy"}
                draggable={false}
              />
              {banner.featured && (
                <>
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,#1D0F18_0%,#1D0F18_50%,rgba(29,15,24,0)_76%)]" />
                  <div className="absolute inset-y-0 left-[6%] flex w-[76%] flex-col justify-center py-5 sm:w-[56%] lg:left-[7%] lg:w-[48%]">
                    <p className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-primary-300 sm:mb-3">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                      THE FRAGRANCE EDIT
                    </p>
                    <h2 className="font-serif text-[26px] font-medium leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[46px]">
                      Find your
                      <br />
                      <em className="font-normal text-secondary-300">signature scent.</em>
                    </h2>
                    <p className="mt-2 max-w-[300px] text-xs leading-relaxed text-white/75 sm:mt-3 sm:max-w-[380px] sm:text-sm">
                      Fresh floral notes, warm amber blends, and everyday body mists curated for every mood.
                    </p>
                    <Link
                      to="/#categories"
                      className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-primary-500"
                    >
                      Explore Fragrances
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        {promoBanners.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => moveSlide(-1)}
              aria-label="Previous promotion"
              className="absolute left-3 top-1/2 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur-sm transition hover:bg-primary-600 md:flex"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => moveSlide(1)}
              aria-label="Next promotion"
              className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur-sm transition hover:bg-primary-600"
            >
              <ChevronRight size={18} />
            </button>
            <div className="absolute bottom-2.5 right-4 flex items-center gap-1.5 sm:bottom-3.5">
              {promoBanners.map((banner, index) => (
                <button
                  key={banner._id || index}
                  type="button"
                  onClick={() => setCurrent(index)}
                  aria-label={`Show promotion ${index + 1}`}
                  aria-current={index === current ? "true" : undefined}
                  className="grid h-5 min-w-5 cursor-pointer place-items-center"
                >
                  <span
                    className={`h-1.5 rounded-full transition-all motion-reduce:transition-none ${
                      index === current ? "w-6 bg-primary-400" : "w-1.5 bg-white/50"
                    }`}
                  />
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
