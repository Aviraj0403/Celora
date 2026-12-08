import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronRight, Truck, Clock, MapPin, Package, PackageCheck, Mail, Phone, ArrowRight, Plus, RotateCcw } from "lucide-react";
import useStoreProfile from "../../hooks/useStoreProfile";

const deliveryWindows = [
  { destination: "Local / within city", time: "1–3 days", width: "w-[18%]" },
  { destination: "Within state", time: "2–5 days", width: "w-[35%]" },
  { destination: "Metro cities", time: "3–6 days", width: "w-[48%]" },
  { destination: "Rest of India", time: "5–9 days", width: "w-[72%]" },
  { destination: "Remote areas", time: "7–12 days", width: "w-full" },
];

const journey = [
  { title: "Order received", description: "Your order begins its journey with us." },
  { title: "Packed with care", description: "Processed and prepared in 1–2 business days." },
  { title: "On its way", description: "Tracking details are shared after dispatch." },
];

const questions = [
  { question: "Where can I find my tracking details?", answer: "Tracking information is shared via SMS, email or WhatsApp once the courier picks up your order. You can also visit the Track Order page for updates." },
  { question: "How soon will my order be dispatched?", answer: "Orders are processed within 1–2 business days. Your items are carefully packed before being handed over to our courier partner." },
  { question: "What if I need help with my delivery?", answer: "Reach us through our Contact page with your order details. We can help with shipping queries, order updates and delivery issues." },
];

export default function ShippingInfo() {
  const store = useStoreProfile();
  return (
    <main className="min-h-screen bg-brand-bg text-brand-text pb-20 md:pb-8 [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-primary-600">
      <header className="relative overflow-hidden border-b border-border bg-surface-muted/65">
        <div className="pointer-events-none absolute -right-24 -top-32 size-[460px] rounded-full border border-border-strong/40" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1240px] px-5 pb-10 pt-6 sm:px-8 sm:pb-14 lg:px-10">
          <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-text-muted sm:mb-10"><Link to="/" className="hover:text-primary-600 transition-colors">Home</Link><ChevronRight size={13} aria-hidden="true" /><span aria-current="page" className="text-brand-text font-medium">Shipping information</span></nav>
          <div className="grid min-w-0 gap-8 lg:grid-cols-[1.4fr_.8fr] lg:items-end lg:gap-14">
            <div><p className="mb-3 flex items-center gap-2.5 celora-eyebrow"><span className="h-px w-7 bg-primary-600" aria-hidden="true" />From Our Shelf to Your Door</p><h1 className="font-serif text-[38px] font-normal leading-[1.08] tracking-[-0.03em] text-brand-text sm:text-[52px] lg:text-[60px]">Thoughtfully packed.<br /><em className="font-normal text-primary-600">On its way to you.</em></h1><p className="mt-4 max-w-[430px] text-sm leading-relaxed text-text-secondary">Everything you need to know about your Celora delivery, from our shelf to your doorstep.</p></div>
            <div className="rounded-2xl bg-surface-plum p-6 text-white sm:p-7 shadow-sm border border-white/10"><div className="mb-4 flex items-center justify-between"><PackageCheck size={28} strokeWidth={1.3} className="text-secondary-300" aria-hidden="true" /><span className="rounded-full border border-white/20 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-secondary-300">ORDER UPDATES</span></div><h2 className="font-serif text-2xl font-normal text-white">Something on the way?</h2><p className="mt-2 text-xs leading-relaxed text-white/75">Follow your parcel and find the latest updates in one place.</p><Link to="/track-order" className="mt-5 flex items-center justify-between border-t border-white/15 pt-4 text-xs font-medium text-secondary-300 transition-colors hover:text-white">Track your order<ArrowUpRight size={16} aria-hidden="true" /></Link></div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1240px] px-5 pb-12 sm:px-8 sm:pb-16 lg:px-10">
        <div className="grid grid-cols-1 gap-3.5 py-7 sm:grid-cols-3 sm:gap-4 sm:py-9">
          <div className="flex items-center gap-3.5 celora-card px-5 py-5"><Clock size={21} strokeWidth={1.5} className="shrink-0 text-primary-600" aria-hidden="true" /><div><p className="text-sm font-semibold text-brand-text">1–2 business days</p><p className="mt-0.5 text-xs text-text-muted">Order processing</p></div></div>
          <div className="flex items-center gap-3.5 celora-card px-5 py-5"><Truck size={21} strokeWidth={1.5} className="shrink-0 text-primary-600" aria-hidden="true" /><div><p className="text-sm font-semibold text-brand-text">Delivery across India</p><p className="mt-0.5 text-xs text-text-muted">With trusted courier partners</p></div></div>
          <div className="flex items-center gap-3.5 celora-card px-5 py-5"><Package size={21} strokeWidth={1.5} className="shrink-0 text-primary-600" aria-hidden="true" /><div><p className="text-sm font-semibold text-brand-text">Shipping charges</p><p className="mt-0.5 text-xs text-text-muted">Shown at checkout</p></div></div>
        </div>

        <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[1.5fr_1fr] lg:gap-8">
          <div className="min-w-0 space-y-6">
            <section className="overflow-hidden celora-card" aria-labelledby="delivery-time-heading">
              <div className="px-5 pb-5 pt-6 sm:px-7 sm:pt-7"><p className="celora-eyebrow mb-2">Delivery Windows</p><h2 id="delivery-time-heading" className="font-serif text-[28px] font-normal tracking-tight text-brand-text sm:text-[32px]">When will it reach you?</h2><p className="mt-1.5 text-xs leading-relaxed text-text-secondary">Delivery windows depend on your destination.</p></div>
              <table className="w-full border-collapse text-left"><caption className="sr-only">Estimated delivery time by destination</caption><thead><tr className="border-y border-border bg-surface-muted/60 text-[11px] tracking-wider text-text-muted"><th scope="col" className="px-5 py-3 font-semibold sm:px-7">DESTINATION</th><th scope="col" className="px-5 py-3 text-right font-semibold sm:px-7">ESTIMATED TIME</th></tr></thead><tbody>{deliveryWindows.map(({ destination, time, width }) => (<tr key={destination} className="border-b border-border/70 last:border-b-0"><th scope="row" className="px-5 py-4 text-xs font-medium text-text-secondary sm:px-7 sm:text-sm">{destination}</th><td className="px-5 py-4 text-right sm:px-7"><span className="text-xs font-semibold text-brand-text">{time}</span><span className="ml-auto mt-2 block h-1 w-20 overflow-hidden rounded-full bg-surface-muted" aria-hidden="true"><span className={`block h-full rounded-full bg-primary-500 ${width}`} /></span></td></tr>))}</tbody></table>
              <p className="border-t border-border bg-surface-muted/40 px-5 py-4 text-xs leading-relaxed text-text-muted sm:px-7">These are estimated delivery windows. Your tracking updates provide the latest status of your parcel.</p>
            </section>

            <section className="celora-card p-5 sm:p-7" aria-labelledby="order-journey-heading"><p className="celora-eyebrow mb-2">The Journey to Your Door</p><h2 id="order-journey-heading" className="font-serif text-[26px] font-normal text-brand-text">A little care at every step.</h2><ol className="mt-6 grid gap-5 sm:grid-cols-3 sm:gap-4">{journey.map((step, index) => (<li key={step.title}><div className="mb-3 flex items-center gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full border border-border-strong bg-surface-muted text-[11px] font-semibold text-primary-700">0{index + 1}</span><span className="h-px flex-1 bg-border" aria-hidden="true" /></div><h3 className="font-sans text-xs font-semibold text-brand-text">{step.title}</h3><p className="mt-1.5 text-xs leading-relaxed text-text-secondary">{step.description}</p></li>))}</ol></section>
          </div>

          <aside className="min-w-0 space-y-5" aria-label="Shipping charges and assistance">
            <section className="rounded-2xl border border-border bg-surface-muted/70 p-6 sm:p-7"><div className="mb-3 flex items-center gap-2 celora-eyebrow"><Package size={14} aria-hidden="true" />Shipping Charges</div><h2 className="font-serif text-[28px] font-normal text-brand-text leading-tight">Clear before<br /><em className="font-normal text-primary-600">you pay.</em></h2><p className="mt-3 text-xs leading-relaxed text-text-secondary">Shipping charges, if any, depend on your order and delivery address and are shown at checkout. Any free-shipping offer is displayed on the store.</p></section>
            <section className="celora-card p-6 sm:p-7"><MapPin size={21} strokeWidth={1.4} className="mb-3 text-primary-600" aria-hidden="true" /><h2 className="font-serif text-2xl font-normal text-brand-text">Stay in the loop.</h2><p className="mt-2.5 text-xs leading-relaxed text-text-secondary">Once the courier picks up your order, tracking details are shared via SMS, email or WhatsApp.</p><Link to="/track-order" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary-700 hover:text-primary-600">Find my order<ArrowUpRight size={15} aria-hidden="true" /></Link></section>
            <section className="rounded-2xl bg-surface-plum text-white p-6 sm:p-7"><p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary-300">We're Here to Help</p><h2 className="font-serif text-2xl font-normal text-white">A question about delivery?</h2>{(store.supportEmail || store.supportPhone) && <div className="mt-4 space-y-2.5">{store.supportEmail && <a href={`mailto:${store.supportEmail}`} className="flex w-fit items-center gap-2.5 break-all text-xs text-white/80 hover:text-white"><Mail size={14} className="shrink-0 text-secondary-300" aria-hidden="true" />{store.supportEmail}</a>}{store.supportPhone && <a href={`tel:${store.supportPhone.replace(/\s+/g, "")}`} className="flex w-fit items-center gap-2.5 text-xs text-white/80 hover:text-white"><Phone size={14} className="text-secondary-300" aria-hidden="true" />{store.supportPhone}</a>}</div>}<Link to="/contact-us" className="mt-5 inline-flex items-center gap-3 rounded-full bg-primary-600 hover:bg-primary-500 px-5 py-2.5 text-xs font-medium text-white transition-colors">Contact support<ArrowUpRight size={14} aria-hidden="true" /></Link></section>
          </aside>
        </div>

        <section className="mt-10 grid gap-6 border-t border-border pt-9 sm:mt-12 lg:grid-cols-[.7fr_1.3fr] lg:gap-12" aria-labelledby="shipping-questions-heading"><div><p className="celora-eyebrow mb-2">Good to Know</p><h2 id="shipping-questions-heading" className="font-serif text-[30px] font-normal leading-tight tracking-tight text-brand-text">A few things<br />you might be wondering.</h2><Link to="/faq" className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary-700 hover:text-primary-600">More answers<ArrowRight size={14} aria-hidden="true" /></Link></div><div className="divide-y divide-border border-y border-border">{questions.map(({ question, answer }) => (<details key={question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-brand-text outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary-600 [&::-webkit-details-marker]:hidden">{question}<Plus size={15} className="shrink-0 text-primary-600 transition-transform group-open:rotate-45 motion-reduce:transition-none" aria-hidden="true" /></summary><p className="mt-3 pr-6 text-xs sm:text-sm leading-relaxed text-text-secondary">{answer}</p></details>))}</div></section>
        <Link to="/return-exchange-policy" className="mt-8 flex items-center justify-between gap-5 celora-card celora-card-interactive px-5 py-5 sm:px-7"><span className="flex items-center gap-3"><RotateCcw size={18} strokeWidth={1.5} className="shrink-0 text-primary-600" aria-hidden="true" /><span><span className="block text-sm font-medium text-brand-text">Need a return or exchange?</span><span className="mt-0.5 block text-xs text-text-muted">Read our policy and find your next steps.</span></span></span><ArrowUpRight size={16} className="shrink-0 text-text-muted" aria-hidden="true" /></Link>
      </div>
    </main>
  );
}
