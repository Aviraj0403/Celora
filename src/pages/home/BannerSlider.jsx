import React from "react";
import { createElement, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles, Truck, WalletCards, RotateCcw, Headphones, Pause, Play } from "lucide-react";
import heroMakeup from "../../image/celora/hero-1.jpg";
import heroSkincare from "../../image/celora/hero-2.jpg";
import heroEssentials from "../../image/celora/hero-3.jpg";

const banners = [
  { eyebrow: "MAKEUP & LIPS", title: "Glow,", highlight: "in your own shade.", description: "Makeup and lip colour for every skin tone, every mood and everyone.", action: "Explore the collection", to: "/#categories", note: "Makeup · Lips · Skincare · Haircare · Fragrance", image: heroMakeup, alt: "Makeup brushes, a red lipstick, mascara and face powder laid out on a beige background", position: "object-[60%_50%]" },
  { eyebrow: "FRESH ON THE SHELF", title: "Meet your", highlight: "new favourites.", description: "See what has just landed and find the next step in your routine.", action: "Discover new arrivals", to: "/#new-arrivals", note: "Something new for your shelf", image: heroSkincare, alt: "Amber bottles, white tubes and pump dispensers arranged on a terracotta background", position: "object-[50%_35%]" },
  { eyebrow: "COMBOS & BUNDLES", title: "Better", highlight: "together.", description: "Pair up your everyday picks, for yourself or for someone you love.", action: "Explore combos", to: "/combos", note: "For you. For them. For anyone.", image: heroEssentials, alt: "Bottles, tubes and a compact arranged on a soft pink background", position: "object-[30%_75%]" },
];
const serviceBenefits = [
  { icon: Truck, title: "Delivery in India", subtitle: "Track your order online" },
  { icon: WalletCards, title: "Secure Checkout", subtitle: "Pay your way" },
  { icon: RotateCcw, title: "Returns", subtitle: "See our return policy" },
  { icon: Headphones, title: "Support", subtitle: "We're here to help" },
];

export default function BannerSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  useEffect(() => {
    if (paused || interacting || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = setInterval(() => setCurrent((previous) => (previous + 1) % banners.length), 6500);
    return () => clearInterval(interval);
  }, [paused, interacting]);
  const moveSlide = (direction) => setCurrent((previous) => (previous + direction + banners.length) % banners.length);

  return (
    <section className="w-full overflow-hidden bg-brand-bg text-brand-text" aria-label="Celora collections">
      <div className="md:hidden" role="region" aria-roledescription="carousel" aria-label="Beauty collections">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f4ddd7]">
          {banners.map((banner, index) => (
            <img key={banner.eyebrow} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${banner.position} ${index === current ? "opacity-100" : "opacity-0"}`} src={banner.image} alt={index === current ? banner.alt : ""} aria-hidden={index !== current} />
          ))}
        </div>
        <div className="bg-[#f8e8e3] px-5 pb-3 pt-6">
          <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-[#942f4d]">{banners[current].eyebrow}</p>
          <h2 className="mt-2 font-serif text-[34px] font-medium leading-[1.1] text-[#471c37]">{banners[current].title} <em className="text-[#a93558]">{banners[current].highlight}</em></h2>
          <p className="mt-3 min-h-12 text-sm leading-6 text-[#775067]">{banners[current].description}</p>
          <Link to={banners[current].to} className="mt-4 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#832a45] px-6 text-sm font-medium text-[#fef0ec]">
            {banners[current].action}<ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <div className="mt-3 flex justify-center">
            {banners.map((banner, index) => (
              <button key={banner.eyebrow} type="button" onClick={() => { setCurrent(index); setPaused(true); }} aria-label={`Show banner ${index + 1}`} aria-current={current === index ? "true" : undefined} className="grid h-11 w-8 place-items-center">
                <span className={`block h-1.5 rounded-full transition-all ${current === index ? "w-5 bg-[#912e4c]" : "w-1.5 bg-[#92617e66]"}`} />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="relative hidden md:block w-full aspect-[1600/656] overflow-hidden [container-type:inline-size] bg-[#f4ddd7] text-[#471c37] [&_a:focus-visible]:outline-2 [&_button:focus-visible]:outline-2 [&_a:focus-visible]:outline-[#832a45] [&_button:focus-visible]:outline-[#832a45] [&_a:focus-visible]:outline-offset-3 [&_button:focus-visible]:outline-offset-3 motion-reduce:[&_*]:transition-none" role="region" aria-roledescription="carousel" aria-label="Beauty collections"
        onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
        onFocusCapture={() => setInteracting(true)}
        onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false); }}>
        {banners.map((banner, index) => (
          <img key={banner.eyebrow} className={`absolute inset-y-0 right-0 h-full w-[56%] object-cover transition-opacity duration-[650ms] ${banner.position} ${index === current ? "opacity-100" : "opacity-0"}`} src={banner.image} alt={index === current ? banner.alt : ""} aria-hidden={index !== current} fetchPriority={index === 0 ? "high" : "low"} />
        ))}
        <div className="absolute inset-y-0 left-[44%] w-[18%] bg-[linear-gradient(90deg,#f4ddd7_0%,transparent_100%)]" aria-hidden="true" />
        <div className="absolute top-[7%] left-[7%] flex items-center gap-[.65cqw] text-[#872a46] [&>svg]:size-[2cqw] [&>svg]:stroke-[1.3] [&>span:first-of-type]:font-serif [&>span:first-of-type]:text-[1.65cqw] [&>span:first-of-type]:tracking-[.08em] max-[600px]:top-[5%] max-[600px]:left-[5%] max-[600px]:[&>span:first-of-type]:text-[2.2cqw] max-[600px]:[&>svg]:size-[2.6cqw]"><Sparkles aria-hidden="true" /><span>Celora</span><span className="ml-[.7cqw] h-px w-[3.5cqw] bg-[#b88d58]" /></div>
        {banners.map((banner, index) => (
          <div key={banner.eyebrow} className={`absolute top-[20%] left-[7%] w-[44%] transition-[opacity,transform,visibility] duration-[650ms] ease-[ease] max-[600px]:top-[19%] max-[600px]:left-[5%] max-[600px]:w-[49%] ${index === current ? "visible translate-y-0 opacity-100" : "invisible translate-y-[10px] opacity-0"}`} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${banners.length}`} aria-hidden={index !== current} inert={index !== current ? true : undefined}>
            <p className="m-0 mb-[1.2cqw] flex items-center gap-[.7cqw] text-[.72cqw] font-semibold tracking-[.22em] text-[#942f4d] [&>span]:h-px [&>span]:w-[1.6cqw] [&>span]:bg-[#b3395d] max-[600px]:mb-[1.1cqw] max-[600px]:text-[1.15cqw] max-[600px]:tracking-[.12em]"><span />{banner.eyebrow}</p>
            <h2 className="m-0 font-serif text-[4.65cqw] font-medium leading-[1.08] tracking-[-.045em] text-[#471c37] [&>em]:font-medium [&>em]:text-[#a93558] max-[600px]:text-[5.1cqw]">{banner.title}<br /><em>{banner.highlight}</em></h2>
            <p className="mt-[1.2cqw] mb-[1.65cqw] max-w-[29cqw] text-[1cqw] leading-[1.7] text-[#775067] max-[600px]:mt-[1.3cqw] max-[600px]:mb-[1.5cqw] max-[600px]:max-w-[40cqw] max-[600px]:text-[1.65cqw] max-[600px]:leading-[1.4]">{banner.description}</p>
            <Link className="inline-flex items-center gap-[2cqw] rounded-[3px] border border-[#832a45] bg-[#832a45] px-[1.5cqw] py-[1cqw] text-[.86cqw] font-medium text-[#fef0ec] no-underline shadow-[0_5px_18px_#5c1e4515] transition-[background,transform] duration-200 hover:-translate-y-[2px] hover:bg-[#65224c] [&>svg]:size-[1.2cqw] max-[600px]:gap-[1.7cqw] max-[600px]:px-[1.8cqw] max-[600px]:py-[1.25cqw] max-[600px]:text-[1.6cqw] max-[600px]:[&>svg]:size-[2cqw]" to={banner.to}>{banner.action}<ArrowUpRight aria-hidden="true" /></Link>
            <p className="mt-[1.1cqw] mb-0 text-[.67cqw] tracking-[.055em] text-[#865a74] max-[600px]:hidden">{banner.note}</p>
          </div>
        ))}
        <div className="absolute bottom-[4%] left-[7%] right-[4%] flex items-center justify-between max-[600px]:bottom-[1%] max-[600px]:left-[4%]">
          <span className="font-serif text-[.85cqw] italic text-[#875a74] max-[600px]:hidden">Glow, in your own shade.</span>
          <div className="flex items-center gap-[.5cqw] [&>button]:grid [&>button]:size-[2.4cqw] [&>button]:cursor-pointer [&>button]:place-items-center [&>button]:rounded-full [&>button]:border [&>button]:border-[#9d325240] [&>button]:bg-[#fef1eec9] [&>button]:p-0 [&>button]:text-[#6b2451] [&>button:hover]:bg-[#e7d6be] [&>button>svg]:size-[1cqw] max-[600px]:gap-[.6cqw] max-[600px]:[&>button]:size-[5.5cqw] max-[600px]:[&>button]:bg-transparent max-[600px]:[&>button]:border-transparent max-[600px]:[&>button>svg]:size-[2.3cqw]">
            <button type="button" onClick={() => moveSlide(-1)} aria-label="Previous banner"><ChevronLeft /></button>
            <div className="flex items-center gap-[.25cqw] px-[.5cqw] [&>button]:grid [&>button]:h-[2.4cqw] [&>button]:w-[1.6cqw] [&>button]:cursor-pointer [&>button]:place-items-center [&>button]:border-0 [&>button]:bg-transparent [&>button]:p-0 [&>button>span]:block [&>button>span]:size-[.4cqw] [&>button>span]:rounded-[10px] [&>button>span]:bg-[#92617e65] [&>button>span]:transition-[width,background] [&>button>span]:duration-300 [&>button[aria-current=true]>span]:w-[1.5cqw] [&>button[aria-current=true]>span]:bg-[#912e4c] max-[600px]:[&>button]:w-[3.5cqw] max-[600px]:[&>button]:h-[5.5cqw] max-[600px]:[&>button>span]:size-[.9cqw] max-[600px]:[&>button[aria-current=true]>span]:w-[2.8cqw]">{banners.map((banner, index) => (
              <button key={banner.eyebrow} type="button" onClick={() => setCurrent(index)} aria-label={`Show banner ${index + 1}`} aria-current={current === index ? "true" : undefined}><span /></button>
            ))}</div>
            <button type="button" onClick={() => moveSlide(1)} aria-label="Next banner"><ChevronRight /></button>
            <button type="button" onClick={() => setPaused((previous) => !previous)} aria-label={paused ? "Play slideshow" : "Pause slideshow"}>{paused ? <Play /> : <Pause />}</button>
          </div>
          <span className="text-[.85cqw] font-semibold text-[#712655] [&>span]:font-normal [&>span]:text-[#8e5f7a] max-[600px]:text-[1.8cqw]">0{current + 1}<span> / 0{banners.length}</span></span>
        </div>
      </div>
      <div className="hidden md:block border-t border-secondary-200 bg-brand-bg">
        <div className="mx-auto grid max-w-[1180px] grid-cols-2 gap-y-6 px-5 py-6 sm:px-10 lg:grid-cols-4 lg:px-12 lg:py-5">
          {serviceBenefits.map(({ icon, title, subtitle }) => (
            <div key={title} className="flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left lg:border-r lg:border-secondary-200 lg:last:border-r-0">
              {createElement(icon, { className: "h-7 w-7 sm:h-6 sm:w-6 shrink-0 text-accent", strokeWidth: 1.8 })}
              <div><p className="text-[12px] sm:text-[11px] font-semibold leading-5 sm:leading-4 text-brand-text">{title}</p><p className="text-[11px] sm:text-[11px] text-brand-text/65 mt-0.5 sm:mt-0">{subtitle}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
