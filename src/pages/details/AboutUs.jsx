import React, { createElement } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight, ChevronRight, Palette, HandHeart, Sparkles, Sun } from "lucide-react";
import aboutHero from "../../image/celora/about-hero.jpg";
import aboutStory from "../../image/celora/about-story.jpg";

const values = [
  { icon: Palette, title: "Your shade, your call", text: "There is no single right way to look. Wear it bold, keep it bare or change your mind tomorrow." },
  { icon: HandHeart, title: "Beauty for everyone", text: "Every skin tone and every gender is welcome here. We want the way we talk about beauty to show it." },
  { icon: Sparkles, title: "Plain, useful words", text: "We would rather be clear than clever. Check the details on each product page, and ask us when you are unsure." },
];

export default function AboutUs() {
  return (
    <main className="overflow-hidden bg-[#faf0ee] text-[#512c43] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-[#c5486d]">
      <section className="relative isolate flex min-h-[440px] items-center overflow-hidden bg-[#511f3f] sm:min-h-[500px] lg:min-h-[550px]" aria-labelledby="about-heading">
        <img src={aboutHero} alt="Loose powder, a cream pot and a small brush on a cream surface" className="absolute inset-0 -z-20 h-full w-full object-cover object-[68%_center] sm:object-center" fetchPriority="high" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#32150fe8_0%,#3b1913c4_35%,#3b19134d_65%,transparent_100%)]" />
        <div className="mx-auto w-full max-w-[1280px] px-5 pb-16 pt-24 sm:px-8 lg:px-10">
          <nav aria-label="Breadcrumb" className="absolute top-6 flex items-center gap-2 text-[11px] text-[#e3a5b8]"><Link to="/" className="transition-colors hover:text-white">Home</Link><ChevronRight size={12} aria-hidden="true" /><span aria-current="page">About us</span></nav>
          <p className="mb-4 flex items-center gap-3 text-[11px] font-medium tracking-[.24em] text-[#e09bb0] sm:text-[11px]"><span className="h-px w-7 bg-[#d2718e]" aria-hidden="true" />THIS IS CELORA</p>
          <h1 id="about-heading" className="max-w-[650px] font-serif text-[47px] font-normal leading-[1.05] tracking-[-.04em] text-[#fee9e4] sm:text-[64px] lg:text-[76px]">Glow, in your<br /><em className="font-normal text-[#e09cb0]">own shade.</em></h1>
          <p className="mt-5 max-w-[310px] text-[13px] leading-7 text-[#edc6d2] sm:max-w-[390px] sm:text-sm">Makeup, lips, skincare, haircare and fragrance.<br />Picked your way, worn your way.</p>
          <a href="#our-story" className="mt-7 inline-flex items-center gap-4 border-b border-[#d2718e]/60 pb-2 text-xs font-medium text-[#e9bac8] transition-colors hover:border-white hover:text-white">Get to know us<ArrowDown size={14} aria-hidden="true" /></a>
        </div>
        <span className="absolute bottom-5 right-6 hidden text-[11px] tracking-[.24em] text-[#5a2b49] sm:block lg:right-10">COLOUR. CARE. FRAGRANCE.</span>
      </section>

      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <section id="our-story" className="grid scroll-mt-28 grid-cols-1 items-center gap-9 py-12 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-20 lg:py-20" aria-labelledby="our-story-heading">
          <div>
            <p className="mb-4 text-[11px] font-semibold tracking-[.22em] text-[#9a6785] sm:text-[11px]">WHAT CELORA IS ABOUT</p>
            <h2 id="our-story-heading" className="max-w-[520px] font-serif text-[34px] font-normal leading-[1.15] tracking-[-.035em] text-[#4d2a40] sm:text-[43px] lg:text-[48px]">Beauty that<br /><em className="font-normal text-[#a63557]">starts with you.</em></h2>
            <div className="mt-6 max-w-[490px] space-y-4 text-[13px] leading-7 text-[#8b6079] sm:text-sm">
              <p>Some days call for a bold lip. Others need nothing more than moisturiser and a favourite scent. Both count.</p>
              <p>Celora is an Indian cosmetics store bringing makeup, lip colour, skincare, haircare and fragrance together in one place.</p>
              <p>Our aim is simple: to help you find what feels like you, whatever your skin tone, gender or routine.</p>
            </div>
            <div className="mt-7 border-l-2 border-[#d2708d] py-1 pl-5"><p className="font-serif text-lg italic leading-relaxed text-[#8f607b] sm:text-xl">No rules to follow.<br />Just what feels like you.</p></div>
          </div>

          <figure className="mx-auto w-full max-w-[480px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[120px] rounded-b-[20px] bg-[#e7d5bd] sm:rounded-t-[170px]">
              <img src={aboutStory} alt="A makeup artist applying lip colour to a person wearing winged eyeliner and pink eyeshadow" className="h-full w-full object-cover object-[40%_center]" loading="lazy" width="1400" height="933" />
              <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#3f1931]/65 to-transparent" aria-hidden="true" />
              <figcaption className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-3 text-[#feebe6] sm:bottom-8 sm:left-8 sm:right-8"><span className="font-serif text-[25px] italic leading-tight sm:text-[29px]">Your face.<br />Your rules.</span><HandHeart size={28} strokeWidth={1} aria-hidden="true" /></figcaption>
            </div>
            <p className="mt-3 text-right text-[11px] tracking-[.12em] text-[#a77c95]">EVERY DAY, IN YOUR OWN SHADE.</p>
          </figure>
        </section>

        <section className="border-t border-[#dbcad4] pb-12 pt-10 sm:pb-16 sm:pt-12" aria-labelledby="about-values-heading">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="mb-3 text-[11px] font-semibold tracking-[.22em] text-[#9a6785] sm:text-[11px]">WHAT GUIDES US</p><h2 id="about-values-heading" className="font-serif text-[32px] font-normal tracking-[-.03em] text-[#4d2a40] sm:text-[40px]">How we think about beauty.</h2></div><p className="max-w-[305px] text-xs leading-6 text-[#9a6986]">The ideas we want to be held to, every time you shop with us.</p></div>
          <div className="grid gap-4 md:grid-cols-3 sm:gap-5">
            {values.map(({ icon, title, text }, index) => (
              <div key={title} className="rounded-[20px] border border-[#eadbc5] bg-[#fff8f6] p-6 lg:p-8">
                <div className="mb-7 flex items-center justify-between">{createElement(icon, { className: "size-6 text-[#976582]", strokeWidth: 1.3, "aria-hidden": true })}<span className="font-serif text-sm italic text-[#b894a9]">0{index + 1}</span></div>
                <h3 className="font-serif text-[23px] font-normal leading-tight text-[#632e50]">{title}</h3><p className="mt-3 text-xs leading-7 text-[#91607d]">{text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="relative isolate overflow-hidden bg-[#303a2f] px-5 py-12 sm:px-8 sm:py-16 lg:py-20" aria-labelledby="about-purpose-heading">
        <Sun className="pointer-events-none absolute -left-24 -top-20 -z-10 size-[400px] text-[#bcc79d]/5" strokeWidth={0.5} aria-hidden="true" />
        <div className="mx-auto grid max-w-[1200px] gap-9 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          <div><p className="mb-5 text-[11px] font-medium tracking-[.22em] text-[#bdc6a7] sm:text-[11px]">A PURPOSE WE COME BACK TO</p><h2 id="about-purpose-heading" className="font-serif text-[34px] font-normal leading-[1.15] tracking-[-.03em] text-[#f3e3df] sm:text-[46px]">More confidence.<br /><em className="font-normal text-[#c1cea7]">Less guesswork.</em></h2></div>
          <div className="space-y-7"><div className="border-b border-[#b9c79e]/20 pb-7"><h3 className="mb-2 font-sans text-xs font-medium text-[#e5e7d3]">Our mission</h3><p className="text-[13px] leading-7 text-[#b7c0aa]">To make beauty shopping simple and welcoming, so you can find what suits you without the pressure.</p></div><div><h3 className="mb-2 font-sans text-xs font-medium text-[#e5e7d3]">Our vision</h3><p className="text-[13px] leading-7 text-[#b7c0aa]">Beauty where everyone feels free to choose their own shade.</p></div></div>
        </div>
      </section>

      <section className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-7 px-5 py-12 sm:px-8 sm:py-16 md:flex-row md:items-center lg:px-10" aria-labelledby="about-collection-heading">
        <div><p className="mb-3 text-[11px] font-semibold tracking-[.2em] text-[#9a6785]">MAKE IT YOUR OWN</p><h2 id="about-collection-heading" className="font-serif text-[32px] font-normal leading-tight tracking-[-.03em] text-[#4d2a40] sm:text-[40px]">Your next favourite starts here.</h2><p className="mt-3 text-xs leading-6 text-[#9a6986]">Find something for your face, your hair or someone you love.</p></div>
        <div className="flex shrink-0 flex-col items-start gap-4"><Link to="/#categories" className="inline-flex items-center gap-7 rounded-full bg-[#932e4c] px-6 py-3.5 text-xs font-medium text-[#fde6e1] transition-colors hover:bg-[#6d2452]">Explore the collection<ArrowUpRight size={16} aria-hidden="true" /></Link><Link to="/contact-us" className="inline-flex items-center gap-3 text-[11px] text-[#8e5e7a] transition-colors hover:text-[#672e52]">A question? Let's talk<ArrowUpRight size={13} aria-hidden="true" /></Link></div>
      </section>
    </main>
  );
}
