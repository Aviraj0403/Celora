import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronRight, RotateCcw, RefreshCw, Clock, PackageCheck, Check, Mail, Phone, HeartHandshake } from "lucide-react";
import returnsHero from "../../image/celora/returns-hero.jpg";
import useStoreProfile from "../../hooks/useStoreProfile";
import careImage from "../../image/celora/care.jpg";

const returnRules = [
  "Raise a request within 7 days of delivery.",
  "Returns are accepted only for damaged, defective, wrong or expired items.",
  "Opened or used beauty products can't be returned for change of mind, including shade or fragrance preference.",
  "Refunds are issued as store credit or to the original payment method.",
];
const exchangeRules = [
  "Damaged, defective, wrong or expired items can be replaced or refunded.",
  "Exchange requests must be raised within 7 days of delivery.",
  "Your replacement will be shipped once the original item is received.",
];
const steps = [
  { title: "Tell us what happened", text: "Visit our Contact Us page and share your issue along with your order details.", note: "Start with your order details" },
  { title: "We'll review your request", text: "Our team reviews your request and confirms approval within 24–48 hours.", note: "A little help from our team" },
  { title: "Return, then a fresh start", text: "Send the product back if we ask you to, and receive your refund or replacement as outlined in our policy.", note: "We'll guide you through the next steps" },
];

export default function ReturnExchange() {
  const store = useStoreProfile();
  return (
    <main className="min-h-screen overflow-hidden bg-[#fcf5f3] text-[#664a5a] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-[#a0387a]">
      <header className="relative isolate flex min-h-[500px] items-center overflow-hidden bg-[#efddd9] sm:min-h-[520px]">
        <img src={returnsHero} alt="Skincare bottles, tubes and jars laid out on a terracotta surface" className="absolute inset-0 -z-20 h-full w-full object-cover object-[68%_center] sm:object-center" fetchPriority="high" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#f6ebe4f0_0%,#f6ebe4ed_65%,#f6ebe470_100%)] sm:bg-[linear-gradient(90deg,#f6ebe4f5_0%,#f6ebe4e8_36%,#f6ebe47a_65%,#f6ebe41a_100%)]" />
        <div className="mx-auto w-full max-w-[1280px] px-5 pb-10 pt-24 sm:px-8 sm:pb-12 lg:px-10">
          <nav aria-label="Breadcrumb" className="absolute top-6 flex flex-wrap items-center gap-2 text-sm text-[#8b6179]"><Link to="/" className="hover:text-[#742959]">Home</Link><ChevronRight size={15} aria-hidden="true" /><span aria-current="page">Returns & exchanges</span></nav>
          <p className="mb-4 text-sm font-medium uppercase tracking-[.13em] text-[#b03e86]">A little peace of mind</p>
          <h1 className="max-w-[700px] font-serif text-[39px] font-normal leading-[1.12] tracking-[-.035em] text-[#563048] sm:text-[54px] lg:text-[66px]">Care that stays.<br /><em className="font-normal text-[#b5408a]">Even after delivery.</em></h1>
          <p className="mt-5 max-w-[480px] text-base leading-8 text-[#7e556d] sm:text-lg">If something isn't right with your order, we're here to help you find the next step.</p>
          <Link to="/contact-us" className="mt-7 inline-flex items-center gap-6 rounded-full bg-[#8a3069] px-6 py-3.5 text-base font-medium text-[#fef1ee] transition-colors hover:bg-[#5c2d4b]">Start a conversation<ArrowUpRight size={19} aria-hidden="true" /></Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1280px] px-5 pb-12 sm:px-8 sm:pb-16 lg:px-10">
        <div className="grid grid-cols-1 gap-4 py-7 md:grid-cols-3 sm:py-10">
          <div className="flex items-center gap-4 rounded-2xl border border-[#e7d5d0] bg-[#fffaf9] p-5 sm:p-6"><RotateCcw size={25} strokeWidth={1.4} className="shrink-0 text-[#c14f97]" aria-hidden="true" /><div><p className="text-lg font-medium text-[#842e64]">7-day window</p><p className="mt-1 text-sm leading-6 text-[#8f6a80]">From the date of delivery</p></div></div>
          <div className="flex items-center gap-4 rounded-2xl border border-[#e7d5d0] bg-[#fffaf9] p-5 sm:p-6"><Clock size={25} strokeWidth={1.4} className="shrink-0 text-[#c14f97]" aria-hidden="true" /><div><p className="text-lg font-medium text-[#842e64]">48-hour processing</p><p className="mt-1 text-sm leading-6 text-[#8f6a80]">After your request is approved</p></div></div>
          <div className="flex items-center gap-4 rounded-2xl border border-[#e7d5d0] bg-[#fffaf9] p-5 sm:p-6"><PackageCheck size={25} strokeWidth={1.4} className="shrink-0 text-[#c14f97]" aria-hidden="true" /><div><p className="text-lg font-medium text-[#842e64]">Hygiene matters</p><p className="mt-1 text-sm leading-6 text-[#8f6a80]">No change-of-mind returns once opened</p></div></div>
        </div>

        <section aria-labelledby="returns-policy-heading">
          <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end"><div><p className="mb-3 text-sm font-medium uppercase tracking-[.12em] text-[#9e6d8a]">Clear details. Thoughtful support.</p><h2 id="returns-policy-heading" className="font-serif text-[32px] font-normal leading-tight tracking-tight text-[#5f3f52] sm:text-[42px]">Our return & exchange policy.</h2></div><p className="max-w-[330px] text-base leading-7 text-[#8d687e]">Before you get in touch, here's what you need to know.</p></div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-7">
            <article className="rounded-[24px] border border-[#e7d5d0] bg-[#fffaf9] p-6 sm:p-8"><div className="mb-6 flex items-center justify-between border-b border-[#e9d7d3] pb-5"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-[#f2dfe4]"><RotateCcw size={21} strokeWidth={1.4} className="text-[#9a6785]" aria-hidden="true" /></span><h3 className="font-serif text-[27px] font-normal text-[#6a475b] sm:text-[30px]">Returns</h3></div><span className="font-serif text-lg italic text-[#ab819a]">01</span></div><ul className="space-y-5">{returnRules.map(rule => <li key={rule} className="flex items-start gap-3 text-base leading-8 text-[#7e5a6f]"><Check size={18} className="mt-2 shrink-0 text-[#a57892]" aria-hidden="true" /><span>{rule}</span></li>)}</ul></article>
            <article className="rounded-[24px] border border-[#dbdfcf] bg-[#f1f3e9] p-6 sm:p-8"><div className="mb-6 flex items-center justify-between border-b border-[#dce1cf] pb-5"><div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-full bg-[#e4e9d8]"><RefreshCw size={21} strokeWidth={1.4} className="text-[#889668]" aria-hidden="true" /></span><h3 className="font-serif text-[27px] font-normal text-[#65724e] sm:text-[30px]">Exchanges</h3></div><span className="font-serif text-lg italic text-[#9eaa89]">02</span></div><ul className="space-y-5">{exchangeRules.map(rule => <li key={rule} className="flex items-start gap-3 text-base leading-8 text-[#778063]"><Check size={18} className="mt-2 shrink-0 text-[#93a276]" aria-hidden="true" /><span>{rule}</span></li>)}</ul><div className="mt-7 border-t border-[#dce1cf] pt-5"><p className="text-sm leading-7 text-[#7c8669]">Please keep the original item and packaging ready while our team helps with your request.</p></div></article>
          </div>
        </section>

        <section className="mt-12 grid min-w-0 grid-cols-1 items-center gap-8 border-t border-[#e1d1da] pt-10 sm:mt-16 sm:pt-14 lg:grid-cols-[.85fr_1.15fr] lg:gap-14" aria-labelledby="return-steps-heading">
          <figure className="relative mx-auto w-full max-w-[470px] overflow-hidden rounded-[24px] bg-[#e8b7c6] lg:mx-0"><img src={careImage} alt="Loose powder, a cream pot and a small brush on a cream surface" className="aspect-[4/5] h-full w-full object-cover" loading="lazy" width="1024" height="1280" /><div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#4b243d]/75 to-transparent" aria-hidden="true" /><figcaption className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-3 text-[#feeeea] sm:bottom-8 sm:left-8 sm:right-8"><span className="font-serif text-[28px] italic leading-tight sm:text-[34px]">Handled with care.<br />From start to finish.</span><HeartHandshake size={29} strokeWidth={1.2} className="shrink-0" aria-hidden="true" /></figcaption></figure>
          <div className="min-w-0"><p className="mb-3 text-sm font-medium uppercase tracking-[.12em] text-[#9e6d8a]">Let's take it one step at a time</p><h2 id="return-steps-heading" className="font-serif text-[32px] font-normal leading-tight tracking-tight text-[#5f3f52] sm:text-[42px]">How to start a return.</h2><ol className="mt-7 space-y-7">{steps.map((step, index) => <li key={step.title} className="flex gap-4 sm:gap-5"><span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#d7c2ce] bg-[#f4e2dd] text-base text-[#9a6785]">{index + 1}</span><div className="border-b border-[#e9d6d1] pb-6"><h3 className="font-sans text-lg font-medium text-[#69465a]">{step.title}</h3><p className="mt-2 text-base leading-8 text-[#8b627a]">{step.text}</p><p className="mt-2 text-sm italic text-[#9f6f8b]">{step.note}</p></div></li>)}</ol><Link to="/contact-us" className="mt-7 inline-flex items-center gap-6 rounded-full bg-[#8a3069] px-6 py-3.5 text-base font-medium text-[#fef1ee] transition-colors hover:bg-[#5c2d4b]">Contact our team<ArrowUpRight size={18} aria-hidden="true" /></Link></div>
        </section>

        <section className="mt-12 flex flex-col justify-between gap-6 rounded-[24px] border border-[#ddccd6] bg-[#efddd9] p-6 sm:mt-16 sm:p-8 lg:flex-row lg:items-center" aria-labelledby="returns-help-heading"><div><h2 id="returns-help-heading" className="font-serif text-[28px] font-normal text-[#69465a] sm:text-[34px]">A real conversation can help.</h2><p className="mt-2 max-w-[540px] text-base leading-8 text-[#8c607a]">Have your order details handy. We're here to help with questions about your return or exchange.</p></div><div className="flex min-w-0 shrink-0 flex-col gap-3">{store.supportEmail && <a href={`mailto:${store.supportEmail}`} className="flex w-fit items-center gap-2.5 break-all text-base text-[#7b526a] hover:text-[#542643]"><Mail size={18} className="shrink-0" aria-hidden="true" />{store.supportEmail}</a>}{store.supportPhone && <a href={`tel:${store.supportPhone.replace(/\s+/g, "")}`} className="flex w-fit items-center gap-2.5 text-base text-[#7b526a] hover:text-[#542643]"><Phone size={18} aria-hidden="true" />{store.supportPhone}</a>}{!store.supportEmail && !store.supportPhone && <Link to="/contact-us" className="flex w-fit items-center gap-2.5 text-base text-[#7b526a] underline hover:text-[#542643]">Visit our Contact page</Link>}</div></section>
      </div>
    </main>
  );
}
