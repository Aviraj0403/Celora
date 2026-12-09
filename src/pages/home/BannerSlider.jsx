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
    eyebrow: "MAKEUP & LIPS",
    title: "Glow,",
    highlight: "in your own shade.",
    description:
      "Velvet lip colours, skin tints and everyday makeup made for every Indian undertone.",
    action: "Explore Makeup",
    to: "/#categories",
    note: "Makeup · Lips · Skincare · Haircare · Fragrance",
    image: heroMakeup,
    alt: "Makeup brushes, a red lipstick, mascara and face powder laid out on a beige background",
    position: "object-[60%_50%]",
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
    position: "object-[50%_35%]",
  },
  {
    eyebrow: "VALUE COMBOS & GIFT SETS",
    title: "Better",
    highlight: "together.",
    description:
      "Save more on curated beauty routines, festive gift sets and daily duo essentials.",
    action: "Shop Combos",
    to: "/combos",
    note: "Curated combos with extra savings",
    image: heroEssentials,
    alt: "Bottles, tubes and a compact arranged on a soft pink background",
    position: "object-[30%_75%]",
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
    <section className="w-full overflow-hidden bg-surface text-brand-text border-b border-border" aria-label="Celora collections">
      {/* Mobile Hero Banner */}
      <div className="md:hidden" role="region" aria-roledescription="carousel" aria-label="Beauty collections">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-primary-50">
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
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-surface/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-600 shadow-xs">
            <Sparkles size={11} aria-hidden="true" />
            {banners[current].eyebrow}
          </span>
        </div>

        <div className="bg-gradient-to-b from-primary-50/50 to-surface px-4 pb-3 pt-4">
          <h1 className="font-serif text-[30px] font-semibold leading-[1.08] text-brand-text">
            {banners[current].title}{" "}
            <em className="font-medium text-primary-600">{banners[current].highlight}</em>
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-text-secondary">
            {banners[current].description}
          </p>
          <div className="mt-3.5 flex items-center justify-between gap-3">
            <Link
              to={banners[current].to}
              className="celora-btn-primary rounded-full !px-5 !py-2.5 text-xs uppercase tracking-wider"
            >
              {banners[current].action}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>

            <div className="flex items-center">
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
                  className="grid h-8 w-6 place-items-center"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${
                      current === index ? "w-5 bg-primary-600" : "w-1.5 bg-border-strong"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Desktop / Tablet Editorial Hero */}
      <div
        className="relative hidden md:block w-full aspect-[1600/560] max-h-[540px] overflow-hidden bg-gradient-to-r from-[#FFF5F9] via-[#FFF9FB] to-[#FCEEF4]"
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
            className={`absolute inset-y-0 right-0 h-full w-[56%] object-cover transition-opacity duration-700 ${banner.position} ${
              index === current ? "opacity-100" : "opacity-0"
            }`}
            src={banner.image}
            alt={index === current ? banner.alt : ""}
            aria-hidden={index !== current}
            fetchPriority={index === 0 ? "high" : "low"}
          />
        ))}

        {/* Soft Studio Blend */}
        <div
          className="absolute inset-y-0 left-[42%] w-[20%] bg-[linear-gradient(90deg,#FFF8FB_0%,rgba(255,248,251,0)_100%)]"
          aria-hidden="true"
        />

        <div className="celora-container relative z-10 flex h-full items-center">
          <div className="relative h-full w-full max-w-[520px] lg:max-w-[580px]">
            {banners.map((banner, index) => (
              <div
                key={banner.eyebrow}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${banners.length}`}
                aria-hidden={index !== current}
                inert={index !== current ? true : undefined}
                className={`absolute inset-y-0 left-0 flex flex-col justify-center pr-6 transition-all duration-500 ${
                  index === current
                    ? "visible translate-y-0 opacity-100"
                    : "invisible translate-y-3 opacity-0"
                }`}
              >
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary-200 bg-surface/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-primary-600 shadow-xs">
                  <Sparkles size={12} aria-hidden="true" />
                  {banner.eyebrow}
                </span>

                <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.05] text-brand-text lg:text-[54px] xl:text-[60px]">
                  {banner.title}
                  <br />
                  <em className="font-medium text-primary-600">{banner.highlight}</em>
                </h1>

                <p className="mt-3.5 max-w-[420px] text-sm leading-relaxed text-text-secondary lg:text-[15px]">
                  {banner.description}
                </p>

                <div className="mt-6 flex items-center gap-4">
                  <Link
                    to={banner.to}
                    className="celora-btn-primary rounded-full !px-7 !py-3.5 text-xs font-bold uppercase tracking-wider"
                  >
                    {banner.action}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                  <span className="hidden text-xs font-medium text-text-muted xl:inline">
                    {banner.note}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="celora-container pointer-events-none absolute inset-x-0 bottom-5 z-20 flex items-center justify-between">
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-border bg-surface/90 px-2.5 py-1.5 shadow-sm backdrop-blur-md">
            <button
              type="button"
              onClick={() => moveSlide(-1)}
              aria-label="Previous banner"
              className="grid h-7 w-7 place-items-center rounded-full text-brand-text transition-colors hover:bg-primary-50 hover:text-primary-600"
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
                      current === index ? "w-6 bg-primary-600" : "w-1.5 bg-border-strong"
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => moveSlide(1)}
              aria-label="Next banner"
              className="grid h-7 w-7 place-items-center rounded-full text-brand-text transition-colors hover:bg-primary-50 hover:text-primary-600"
            >
              <ChevronRight size={15} />
            </button>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              className="ml-0.5 grid h-7 w-7 place-items-center rounded-full border-l border-border pl-1 text-text-secondary transition-colors hover:text-primary-600"
            >
              {paused ? <Play size={12} /> : <Pause size={12} />}
            </button>
          </div>

          <span className="rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-brand-text shadow-xs backdrop-blur-sm tabular-nums">
            0{current + 1} <span className="text-text-muted font-normal">/ 0{banners.length}</span>
          </span>
        </div>
      </div>

      {/* Nykaa-Style Service Assurance Strip */}
      <div className="border-t border-border bg-surface">
        <div className="celora-container grid grid-cols-2 gap-3 py-3.5 sm:py-4 lg:grid-cols-4">
          {serviceBenefits.map(({ icon, title, subtitle }) => (
            <div
              key={title}
              className="flex items-center gap-3 rounded-xl px-2 py-1 lg:justify-center lg:border-r lg:border-border lg:last:border-r-0"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-600">
                {createElement(icon, { size: 17, strokeWidth: 1.9 })}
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
