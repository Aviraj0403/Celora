import React from "react";
import { Link } from "react-router-dom";
import heroImage from "../../image/celora/hero-1.jpg";

export default function BannerSlider() {
  return (
    <section className="bg-primary-50" aria-labelledby="hero-heading">
      <div className="grid md:min-h-[560px] md:grid-cols-2">
        <img src={heroImage} alt="Makeup brushes, a red lipstick, mascara and face powder on a beige surface" fetchPriority="high" className="aspect-[5/4] h-full w-full object-cover object-[60%_50%] md:order-2 md:aspect-auto" />
        <div className="flex flex-col justify-center px-5 py-10 md:order-1 md:px-12 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <p className="eyebrow">Makeup · Skin · Hair · Fragrance</p>
          <h1 id="hero-heading" className="mt-4 text-[2.75rem] leading-[1.05] md:text-6xl lg:text-7xl">Glow, in your own shade.</h1>
          <p className="lede mt-5 max-w-md">Everyday beauty for every skin tone, delivered across India.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/new-products" className="btn btn-solid">Shop new arrivals</Link>
            <Link to="/#categories" className="btn btn-line">Browse categories</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
