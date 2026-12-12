import React, { createElement, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Truck,
  ShieldCheck,
  RotateCcw,
  BadgeCheck,
  Pause,
  Play,
} from "lucide-react";
import heroMakeup from "../../image/celora/hero-1.jpg";
import heroSkincare from "../../image/celora/hero-2.jpg";
import heroEssentials from "../../image/celora/hero-3.jpg";

const banners = [
  {
    eyebrow: "EVERYDAY CARE. ELEVATED.",
    title: "Discover Your",
    highlight: "Beauty Essentials.",
    description:
      "Explore thoughtfully selected skincare, haircare, makeup and everyday care essentials.",
    action: "SHOP NOW",
    to: "/new-products",
    secondaryAction: "EXPLORE COLLECTIONS",
    secondaryTo: "/#categories",
    note: "Skincare · Haircare · Makeup · Bodycare · Essentials",
    image: heroMakeup,
    alt: "Curated beauty and cosmetic essentials arranged on a warm ivory and beige backdrop",
    position: "object-[65%_45%]",
  },
  {
    eyebrow: "FRESH ON THE SHELF",
    title: "Meet your",
    highlight: "new favourites.",
    description:
      "Just-landed serums, hydrating cleansers and daily actives curated for glowing skin.",
    action: "Shop New Arrivals",
    to: "/#new-arrivals",
    note: "Curated beauty picks · Updated weekly",
    image: heroSkincare,
    alt: "Amber bottles, white tubes and pump dispensers arranged on a terracotta background",
    position: "object-[55%_40%]",
  },
  {
    eyebrow: "VALUE COMBOS & GIFT SETS",
    title: "Better",
    highlight: "together.",
    description:
      "Save more on curated beauty routines, festive gift sets and daily duo essentials.",
    action: "Explore Combos",
    to: "/combos",
    note: "Curated combos with extra savings",
    image: heroEssentials,
    alt: "Bottles, tubes and a compact arranged on a soft pink background",
    position: "object-[50%_55%]",
  },
];

const serviceBenefits = [
  { icon: BadgeCheck, title: "100% Authentic", subtitle: "Sourced directly & verified" },
  { icon: Truck, title: "Fast Delivery", subtitle: "Trackable across India" },
  { icon: RotateCcw, title: "Easy Returns", subtitle: "Simple return support" },
  { icon: ShieldCheck, title: "Secure Checkout", subtitle: "UPI, Cards & COD available" },
];

export default function BannerSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);

  useEffect(() => {
    if (paused || interacting || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = setInterval(
      () => setCurrent((previous) => (previous + 1) % banners.length),
      6500
    );
    return () => clearInterval(interval);
  }, [paused, interacting]);

  const moveSlide = (direction) =>
    setCurrent((previous) => (previous + direction + banners.length) % banners.length);

  return (
    <section className="w-full overflow-hidden bg-transparent text-brand-text border-b border-border/70" aria-label="Celora collections">
      {/* Mobile Full-Bleed Luxury Editorial Card */}
      <div className="md:hidden px-3 pt-3 pb-2" role="region" aria-roledescription="carousel" aria-label="Beauty collections">
        <div className="relative aspect-[4/4.35] max-h-[410px] w-full overflow-hidden rounded-2xl bg-surface-plum shadow-[0_14px_32px_-12px_rgba(66,43,56,0.34)]">
          {banners.map((banner, index) => (
            <img
              key={banner.eyebrow}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${banner.position} ${
                index === current ? "opacity-100" : "opacity-0"
              }`}
              src={banner.image}
              alt={index === current ? banner.alt : ""}
              aria-hidden={index !== current}
            />
          ))}
          <div
            className="absolute inset-0 bg-[linear-gradient(180deg,rgba(29,15,24,0.18)_0%,rgba(29,15,24,0.38)_48%,rgba(29,15,24,0.92)_100%)]"
            aria-hidden="true"
          />

          <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md">
            <Sparkles size={11} className="text-primary-300" aria-hidden="true" />
            {banners[current].eyebrow}
          </span>

          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white">
            <h1 className="font-serif text-[clamp(1.625rem,6vw,2.125rem)] font-semibold leading-[1.06] text-white">
              {banners[current].title}{" "}
              <em className="font-normal text-primary-300">{banners[current].highlight}</em>
            </h1>
            <p className="mt-1.5 line-clamp-2 text-xs sm:text-sm leading-relaxed text-white/85">
              {banners[current].description}
            </p>
            <div className="mt-3.5 flex items-center justify-between gap-3">
              <Link
                to={banners[current].to}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-primary-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-primary-700 active:scale-95"
              >
                {banners[current].action}
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>

              <div className="flex items-center gap-1 rounded-full bg-black/35 px-2 py-1 backdrop-blur-sm">
                {banners.map((banner, index) => (
                  <button
                    key={banner.eyebrow}
                    type="button"
                    onClick={() => {
                      setCurrent(index);
                      setPaused(true);
                    }}
                    aria-label={`Show banner ${index + 1}`}
                    aria-current={current === index ? "true" : undefined}
                    className="grid h-5 place-items-center px-0.5"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all ${
                        current === index ? "w-5 bg-primary-400" : "w-1.5 bg-white/45"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop / Tablet Framed Full-Bleed Editorial Hero */}
      <div className="hidden md:block celora-container pt-4 pb-2">
        <div
          className="relative w-full h-[360px] lg:h-[430px] xl:h-[480px] overflow-hidden rounded-3xl border border-border bg-surface-plum shadow-[0_18px_42px_-16px_rgba(66,43,56,0.28)]"
          role="region"
          aria-roledescription="carousel"
          aria-label="Beauty collections"
          onMouseEnter={() => setInteracting(true)}
          onMouseLeave={() => setInteracting(false)}
          onFocusCapture={() => setInteracting(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
          }}
        >
          {banners.map((banner, index) => (
            <img
              key={banner.eyebrow}
              className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${banner.position} ${
                index === current ? "scale-100 opacity-100" : "scale-[1.02] opacity-0"
              }`}
              src={banner.image}
              alt={index === current ? banner.alt : ""}
              aria-hidden={index !== current}
              fetchPriority={index === 0 ? "high" : "low"}
            />
          ))}

          {/* Rich Editorial Scrim for Crisp Text Contrast */}
          <div
            className="absolute inset-0 bg-[linear-gradient(90deg,rgba(24,11,19,0.88)_0%,rgba(24,11,19,0.68)_38%,rgba(24,11,19,0.22)_72%,rgba(24,11,19,0.06)_100%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full items-center px-8 lg:px-12 xl:px-16">
            <div className="relative h-full w-full max-w-[520px]">
              {banners.map((banner, index) => (
                <div
                  key={banner.eyebrow}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${banners.length}`}
                  aria-hidden={index !== current}
                  inert={index !== current ? true : undefined}
                  className={`absolute inset-y-0 left-0 flex flex-col justify-center transition-all duration-500 ${
                    index === current
                      ? "visible translate-y-0 opacity-100"
                      : "invisible translate-y-3 opacity-0"
                  }`}
                >
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-primary-200 backdrop-blur-md">
                    <Sparkles size={12} aria-hidden="true" />
                    {banner.eyebrow}
                  </span>

                  <h1 className="mt-3.5 font-serif text-[clamp(2.25rem,3.6vw,3.5rem)] font-semibold leading-[1.04] text-white">
                    {banner.title}
                    <br />
                    <em className="font-normal text-primary-300">{banner.highlight}</em>
                  </h1>

                  <p className="mt-3 max-w-[400px] text-sm leading-relaxed text-white/80">
                    {banner.description}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Link
                      to={banner.to}
                      className="celora-btn-primary rounded-full !px-6 !py-3 text-xs font-bold uppercase tracking-wider"
                    >
                      {banner.action}
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                    <Link
                      to={banner.secondaryTo || "/#categories"}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/35 bg-white/10 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm transition hover:bg-white/20"
                    >
                      {banner.secondaryAction || "EXPLORE COLLECTIONS"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Controls */}
          <div className="pointer-events-none absolute inset-x-6 bottom-5 z-20 flex items-center justify-between lg:inset-x-10">
            <span className="hidden text-xs font-medium tracking-wide text-white/75 lg:inline">
              {banners[current].note}
            </span>

            <div className="pointer-events-auto ml-auto flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-2.5 py-1.5 text-white shadow-sm backdrop-blur-md">
              <button
                type="button"
                onClick={() => moveSlide(-1)}
                aria-label="Previous banner"
                className="grid h-7 w-7 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white"
              >
                <ChevronLeft size={15} />
              </button>

              <div className="flex items-center gap-1.5 px-1">
                {banners.map((banner, index) => (
                  <button
                    key={banner.eyebrow}
                    type="button"
                    onClick={() => setCurrent(index)}
                    aria-label={`Show banner ${index + 1}`}
                    aria-current={current === index ? "true" : undefined}
                    className="grid h-5 place-items-center px-0.5"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        current === index ? "w-6 bg-primary-400" : "w-1.5 bg-white/45"
                      }`}
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => moveSlide(1)}
                aria-label="Next banner"
                className="grid h-7 w-7 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/15 hover:text-white"
              >
                <ChevronRight size={15} />
              </button>

              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                className="ml-0.5 grid h-7 w-7 place-items-center rounded-full border-l border-white/20 pl-1 text-white/80 transition-colors hover:text-white"
              >
                {paused ? <Play size={12} /> : <Pause size={12} />}
              </button>

              <span className="border-l border-white/20 pl-2 pr-1 text-[11px] font-semibold text-white/90 tabular-nums">
                0{current + 1}<span className="text-white/50 font-normal">/0{banners.length}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Service Assurance Strip */}
      <div className="bg-surface">
        <div className="celora-container grid grid-cols-2 gap-3 py-3 sm:py-3.5 lg:grid-cols-4">
          {serviceBenefits.map(({ icon, title, subtitle }) => (
            <div
              key={title}
              className="flex items-center gap-3 rounded-xl px-2 py-1 lg:justify-center lg:border-r lg:border-border lg:last:border-r-0"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-600">
                {createElement(icon, { size: 16, strokeWidth: 1.9 })}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-brand-text">{title}</p>
                <p className="truncate text-[11px] text-text-muted">{subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
