import React from "react";
import { Link } from "react-router-dom";
import usePageMeta from "../../hooks/usePageMeta";
import aboutHero from "../../image/celora/about-hero.jpg";
import aboutStory from "../../image/celora/about-story.jpg";

const principles = [
  { title: "Every skin tone", text: "Shade names and options are shown on the product page, so you can choose before you pay." },
  { title: "Plain language", text: "We say what a product is and how to use it. If something is unclear, ask us." },
  { title: "Your routine", text: "One lipstick or the whole shelf. Buy what you will actually use." },
];

export default function AboutUs() {
  usePageMeta({ title: "About | Celora", description: "Celora is an Indian beauty store for makeup, skincare, haircare and fragrance.", canonical: "/about-us" });
  return (
    <div>
      <img src={aboutHero} alt="Loose powder, a cream pot and a small brush on a cream surface" fetchPriority="high" className="aspect-[4/3] w-full object-cover md:aspect-[3/1]" />

      <section className="section" aria-labelledby="about-heading">
        <div className="shell grid items-center gap-10 md:grid-cols-2 md:gap-20">
          <div>
            <p className="eyebrow">About Celora</p>
            <h1 id="about-heading" className="mt-4 text-4xl leading-tight md:text-5xl">Beauty that starts with you.</h1>
            <div className="lede mt-6 space-y-4">
              <p>Celora is an Indian beauty store for makeup, lip colour, skincare, haircare and fragrance.</p>
              <p>Some days call for a red lip. Others need only moisturiser. We stock for both, and we would rather help you choose well than choose more.</p>
            </div>
          </div>
          <img src={aboutStory} alt="A makeup artist applying lip colour" loading="lazy" className="aspect-[4/5] w-full object-cover object-[40%_center]" />
        </div>
      </section>

      <section className="section border-t border-brand-text/10" aria-label="How we work">
        <div className="shell grid gap-8 md:grid-cols-3 md:gap-10">
          {principles.map((item) => (
            <div key={item.title}>
              <h2 className="text-2xl">{item.title}</h2>
              <p className="lede mt-2">{item.text}</p>
            </div>
          ))}
        </div>
        <div className="shell mt-12 flex flex-col gap-3 sm:flex-row">
          <Link to="/new-products" className="btn btn-solid">Shop new arrivals</Link>
          <Link to="/contact-us" className="btn btn-line">Contact us</Link>
        </div>
      </section>
    </div>
  );
}
