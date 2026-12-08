import React from "react";
import { createElement } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Gift, Palette, Sparkles, Sun } from "lucide-react";
import makeupImage from "../../image/celora/about-story.jpg";

const reasons = [
  {
    icon: Palette,
    title: "Your shade, your call",
    text: "Beauty has no single look. Choose the colours and finishes that feel right on you.",
  },
  {
    icon: Sun,
    title: "Made for your everyday",
    text: "Makeup, lips, skincare, haircare and fragrance, sorted by category so you can shop your routine.",
  },
  {
    icon: Sparkles,
    title: "For every face",
    text: "All skin tones and all genders are welcome here. Wear a little or wear a lot.",
  },
  {
    icon: Gift,
    title: "Nice to give",
    text: "Mark a birthday, a celebration or just because with something picked for them.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="px-3 pb-10 sm:px-6 lg:px-5" aria-labelledby="why-celora-heading">
      <div className="relative mx-auto overflow-hidden rounded-[24px] border border-[#e2d3dc] bg-[#f5eae7] px-5 py-7 sm:rounded-[32px] sm:px-8 sm:py-10 lg:px-12 lg:py-12 xl:px-16">
        <div className="mb-7 flex items-center gap-4 sm:mb-10">
          <span className="size-1.5 shrink-0 rounded-full bg-[#a73557]" aria-hidden="true" />
          <p className="text-[11px] font-medium tracking-[.2em] text-[#744e64] sm:text-[11px]">THE CELORA WAY</p>
          <span className="h-px flex-1 bg-[#d5bfcc]" aria-hidden="true" />
          <span className="hidden text-[11px] tracking-[.12em] text-[#946681] sm:block">GLOW, IN YOUR OWN SHADE</span>
        </div>

        <div className="grid min-w-0 grid-cols-1 items-center gap-8 md:grid-cols-[.85fr_1.15fr] md:gap-9 lg:gap-14 xl:gap-20">
          <figure className="relative mx-auto min-w-0 w-full max-w-[460px] md:mx-0">
            <div className="absolute -inset-2 rounded-t-[220px] rounded-b-[20px] border border-[#bb9aad]/60 sm:-inset-3" aria-hidden="true" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[210px] rounded-b-xl bg-[#e5aebe]">
              <img src={makeupImage} alt="A makeup artist applying lip colour to a person wearing pink eyeshadow and winged eyeliner" className="h-full w-full object-cover object-[45%_center]" loading="lazy" width="1400" height="933" />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#35192b]/65 to-transparent" aria-hidden="true" />
              <figcaption className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-3 text-[#feebe6] sm:bottom-8 sm:left-8 sm:right-8">
                <span className="font-serif text-2xl leading-tight sm:text-3xl">Your colour.<br /><em>Your way.</em></span>
                <Sparkles className="size-8 shrink-0 opacity-80" strokeWidth={1} aria-hidden="true" />
              </figcaption>
            </div>
          </figure>

          <div className="min-w-0">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[.2em] text-[#a63557]">Why choose Celora</p>
            <h2 id="why-celora-heading" className="max-w-[600px] font-serif text-[34px] font-normal leading-[1.12] tracking-[-.035em] text-[#3f2736] sm:text-[42px] xl:text-[52px]">More you.<br /><em className="font-normal text-[#a63557]">In every shade.</em></h2>
            <p className="mt-4 max-w-[490px] text-[13px] leading-7 text-[#7b5c6e] sm:text-sm">A swipe of colour. A favourite scent. A few minutes that are yours. We believe beauty should fit you, not the other way round.</p>

            <div className="mt-7 grid gap-x-7 gap-y-6 sm:grid-cols-2 lg:mt-8 lg:gap-y-8">
              {reasons.map(({ icon, title, text }, index) => (
                <div key={title} className="group border-t border-[#d5c0cc] pt-4">
                  <div className="mb-3 flex items-center justify-between">
                    {createElement(icon, { className: "size-5 text-[#a63557] transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none", strokeWidth: 1.4, "aria-hidden": true })}
                    <span className="font-serif text-sm italic text-[#ab829a]">0{index + 1}</span>
                  </div>
                  <h3 className="font-sans text-sm font-semibold text-[#492d3f] lg:text-[15px]">{title}</h3>
                  <p className="mt-1.5 text-xs leading-[1.8] text-[#816174] lg:text-[13px]">{text}</p>
                </div>
              ))}
            </div>

            <Link to="/#categories" className="mt-7 inline-flex items-center gap-5 rounded-full bg-[#892b47] px-6 py-3.5 text-xs font-medium text-[#feede8] transition-colors hover:bg-[#66224d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#892b47] lg:mt-8">
              Start exploring<ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[#d5c0cc] pt-5 text-[11px] tracking-[.16em] text-[#8b5c77] sm:mt-12 sm:gap-x-9 sm:text-[11px]">
          <span>FOR YOUR FACE</span><span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#c5466c]" />
          <span>FOR YOUR ROUTINE</span><span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#c5466c]" />
          <span>FOR YOUR LOVED ONES</span>
        </div>
      </div>
    </section>
  );
}
