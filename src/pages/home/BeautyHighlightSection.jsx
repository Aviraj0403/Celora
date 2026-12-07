import React from "react";
import { ArrowUpRight, Palette } from "lucide-react";
import { Link } from "react-router-dom";
import shadeSwatches from "../../image/celora/lip-2.jpg";

const routineSteps = [
  { title: "Start with you", text: "Think about your skin tone, your undertone and the finish you like to wear." },
  { title: "Compare the shades", text: "Check the shade options and product details before you pick." },
  { title: "Build your routine", text: "Add one step at a time. Keep what works for your day and skip what doesn't." },
];

export default function BeautyHighlightSection() {
  return (
    <section className="px-3 py-5 sm:px-6 lg:px-5" aria-labelledby="find-your-shade-heading">
      <div className="relative isolate overflow-hidden rounded-[24px] bg-accent px-5 py-7 text-[#fff1ee] sm:rounded-[32px] sm:px-9 sm:py-10 lg:px-12 xl:px-16">
        <div className="mb-8 flex items-center justify-between gap-4 border-b border-white/15 pb-5 lg:mb-10">
          <span className="flex items-center gap-2.5 text-[11px] tracking-[.23em] text-[#f0cdd6] sm:text-[11px]"><Palette size={16} strokeWidth={1.3} aria-hidden="true" />THE SHADE EDIT</span>
          <span className="text-[11px] tracking-[.17em] text-[#dcb4c6] sm:text-[11px]">CELORA</span>
        </div>

        <div className="grid min-w-0 grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-9 xl:grid-cols-[1fr_1.2fr_.85fr] xl:gap-12">
          <div className="min-w-0 md:col-span-2 xl:col-span-1">
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[.22em] text-secondary sm:text-[11px]">No rules. Just you.</p>
            <h2 id="find-your-shade-heading" className="font-serif text-[48px] font-normal leading-[1.04] tracking-[-.045em] text-[#fff1ee] sm:text-[60px] xl:text-[64px]">Find your<br /><em className="font-normal text-secondary">own shade.</em></h2>
            <p className="mt-5 max-w-[310px] text-[13px] leading-7 text-[#e8cdda] md:max-xl:max-w-[550px]">Bold red, soft nude or somewhere in between. The right one is the one that feels like you.</p>
          </div>

          <figure className="relative min-w-0 overflow-hidden rounded-t-[100px] rounded-b-2xl border border-white/15 sm:rounded-t-[140px]">
            <img src={shadeSwatches} alt="Four lip colour swatches in nude, rose, pink and red on a pale pink background" className="aspect-[4/5] w-full object-cover" loading="lazy" decoding="async" />
          </figure>

          <div className="min-w-0">
            <p className="mb-6 text-[11px] font-medium tracking-[.2em] text-secondary">YOUR ROUTINE, YOUR WAY</p>
            <ol className="space-y-6 lg:space-y-8">
              {routineSteps.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="pt-0.5 font-serif text-sm italic text-secondary">0{index + 1}</span>
                  <div><h3 className="font-sans text-sm font-medium text-[#fff1ee]">{step.title}</h3><p className="mt-2 text-xs leading-[1.85] text-[#dcb9ca]">{step.text}</p></div>
                </li>
              ))}
            </ol>
            <Link to="/#categories" className="mt-8 inline-flex items-center gap-5 border-b border-secondary/50 pb-2 text-xs font-medium text-secondary transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary">Shop by category<ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
