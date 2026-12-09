import React, { createElement } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Gift, Palette, Sparkles, Sun } from "lucide-react";
import makeupImage from "../../image/celora/about-story.jpg";

const reasons = [
  {
    icon: Palette,
    title: "Your shade, your call",
    text: "Discover rich pigments, sheer tints and skin-loving finishes made for real Indian undertones.",
  },
  {
    icon: Sun,
    title: "Made for your everyday",
    text: "Makeup, lips, skincare, haircare and fragrance organised cleanly so you build your routine fast.",
  },
  {
    icon: Sparkles,
    title: "Curated for every tone",
    text: "Thoughtful formulas tested for everyday wear—whether you go bare-faced or full glam.",
  },
  {
    icon: Gift,
    title: "Gift sets worth keeping",
    text: "Pick curated beauty combos and gift sets ready for birthdays, festivals or self-care Sundays.",
  },
];

export default function WhyChooseUs() {
  return (
    <section aria-labelledby="why-celora-heading">
      <div className="relative mx-auto overflow-hidden rounded-3xl border border-border bg-surface px-5 py-8 shadow-[0_6px_24px_rgba(25,17,24,0.04)] sm:px-8 sm:py-10 lg:px-12 lg:py-12">
        <div className="mb-7 flex items-center gap-3 sm:mb-9">
          <span className="size-2 shrink-0 rounded-full bg-primary-600" aria-hidden="true" />
          <p className="celora-eyebrow">THE CELORA PROMISE</p>
          <span className="h-px flex-1 bg-border" aria-hidden="true" />
          <span className="hidden text-[11px] font-semibold tracking-[0.14em] text-text-muted sm:block">
            GLOW, IN YOUR OWN SHADE
          </span>
        </div>

        <div className="grid min-w-0 grid-cols-1 items-center gap-8 md:grid-cols-[0.85fr_1.15fr] md:gap-10 lg:gap-14">
          <figure className="relative mx-auto min-w-0 w-full max-w-[420px] md:mx-0">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-primary-100 bg-primary-50">
              <img
                src={makeupImage}
                alt="A makeup artist applying lip colour to a person wearing pink eyeshadow and winged eyeliner"
                className="h-full w-full object-cover object-[45%_center]"
                loading="lazy"
                width="1400"
                height="933"
              />
              <div
                className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-surface-plum/85 via-surface-plum/30 to-transparent"
                aria-hidden="true"
              />
              <figcaption className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-3 text-white sm:bottom-7 sm:left-7 sm:right-7">
                <span className="font-serif text-2xl leading-tight text-white sm:text-3xl">
                  Your colour.
                  <br />
                  <em className="text-primary-300">Your way.</em>
                </span>
                <Sparkles className="size-7 shrink-0 text-primary-200" strokeWidth={1.3} aria-hidden="true" />
              </figcaption>
            </div>
          </figure>

          <div className="min-w-0">
            <p className="celora-eyebrow mb-2">Why Shop Celora</p>
            <h2
              id="why-celora-heading"
              className="max-w-[560px] font-serif text-3xl font-semibold leading-[1.1] text-brand-text sm:text-4xl lg:text-[46px]"
            >
              Beauty essentials made{" "}
              <em className="font-medium text-primary-600">for real routines.</em>
            </h2>
            <p className="mt-3 max-w-[490px] text-sm leading-relaxed text-text-secondary">
              One swipe of velvet colour, one soothing serum step. Thoughtful essentials curated for daily confidence.
            </p>

            <div className="mt-7 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:mt-8">
              {reasons.map(({ icon, title, text }, index) => (
                <div key={title} className="group rounded-2xl border border-border bg-brand-bg/70 p-4 transition-colors hover:border-primary-200 hover:bg-primary-50/40">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-surface text-primary-600 border border-border">
                      {createElement(icon, { size: 17, strokeWidth: 1.8, "aria-hidden": true })}
                    </span>
                    <span className="font-serif text-sm italic text-text-muted">0{index + 1}</span>
                  </div>
                  <h3 className="font-sans text-sm font-bold text-brand-text">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">{text}</p>
                </div>
              ))}
            </div>

            <Link
              to="/#categories"
              className="mt-7 celora-btn-primary rounded-full !px-6 !py-3 text-xs uppercase tracking-wider"
            >
              Start Exploring
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
