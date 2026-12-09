import React from "react";
import { ArrowUpRight, Palette } from "lucide-react";
import { Link } from "react-router-dom";
import shadeSwatches from "../../image/celora/lip-2.jpg";

const routineSteps = [
  {
    title: "Start with your undertone",
    text: "Choose sheer everyday nudes, berry stains or bold mattes matched to warm, cool or neutral undertones.",
  },
  {
    title: "Preview shade details",
    text: "Tap into each product to compare finish, shade swatches and verified customer ratings before adding to bag.",
  },
  {
    title: "Complete your vanity",
    text: "Pair lip colour with prepping skincare and mist—curated combos make building your shelf effortless.",
  },
];

export default function BeautyHighlightSection() {
  return (
    <section aria-labelledby="find-your-shade-heading">
      <div className="relative isolate overflow-hidden rounded-3xl bg-surface-plum px-5 py-8 text-white shadow-[0_18px_40px_-14px_rgba(29,15,24,0.45)] sm:px-9 sm:py-10 lg:px-12 xl:px-14">
        <div className="mb-8 flex items-center justify-between gap-4 border-b border-white/15 pb-4 lg:mb-10">
          <span className="flex items-center gap-2 text-[11px] font-bold tracking-[0.2em] text-primary-300">
            <Palette size={15} strokeWidth={1.6} aria-hidden="true" />
            THE SHADE STUDIO
          </span>
          <span className="text-[11px] font-semibold tracking-[0.18em] text-white/60">CELORA EDIT</span>
        </div>

        <div className="grid min-w-0 grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-9 xl:grid-cols-[1fr_1.15fr_0.9fr] xl:gap-12">
          <div className="min-w-0 md:col-span-2 xl:col-span-1">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-primary-300">
              Shade Finder
            </p>
            <h2
              id="find-your-shade-heading"
              className="font-serif text-4xl font-semibold leading-[1.06] text-white sm:text-5xl xl:text-[54px]"
            >
              Find your
              <br />
              <em className="font-normal text-secondary-300">signature shade.</em>
            </h2>
            <p className="mt-4 max-w-[330px] text-sm leading-relaxed text-white/75 md:max-xl:max-w-[540px]">
              Velvet rose, warm terracotta or classic crimson. Explore lip tints and colour formulas designed to flatter effortlessly.
            </p>
          </div>

          <figure className="relative min-w-0 overflow-hidden rounded-2xl border border-white/15 bg-white/5">
            <img
              src={shadeSwatches}
              alt="Four lip colour swatches in nude, rose, pink and red on a pale pink background"
              className="aspect-[4/4.6] w-full object-cover"
              loading="lazy"
              decoding="async"
            />
          </figure>

          <div className="min-w-0">
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[0.18em] text-secondary-300">
              3 Steps to Your Shade
            </p>
            <ol className="space-y-5 lg:space-y-6">
              {routineSteps.map((step, index) => (
                <li key={step.title} className="flex gap-3.5 border-b border-white/10 pb-4 last:border-b-0 last:pb-0">
                  <span className="pt-0.5 font-serif text-base italic text-primary-300">0{index + 1}</span>
                  <div>
                    <h3 className="font-sans text-sm font-bold text-white">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-white/70">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link
              to="/#categories"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-primary-500"
            >
              Shop Lip &amp; Face Shades
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
