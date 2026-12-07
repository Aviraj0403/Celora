import React from "react";
import { Link } from "react-router-dom";

/** Shared frame for help pages: one heading, one line of context, a readable column. */
export function InfoPage({ title, intro, children }) {
  return (
    <div className="section min-h-[70vh]">
      <div className="shell max-w-3xl">
        <h1 className="text-4xl md:text-5xl">{title}</h1>
        {intro && <p className="lede mt-3">{intro}</p>}
        {children}
      </div>
    </div>
  );
}

export function Block({ title, children }) {
  return (
    <section className="mt-10 border-t border-brand-text/10 pt-8">
      <h2 className="text-2xl">{title}</h2>
      <div className="mt-4 text-[15px] leading-7 text-brand-text/75">{children}</div>
    </section>
  );
}

export function Questions({ items }) {
  return (
    <div className="divide-y divide-brand-text/10 border-y border-brand-text/10">
      {items.map(({ q, a }) => (
        <details key={q} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[15px] font-medium text-brand-text [&::-webkit-details-marker]:hidden">
            {q}
            <span aria-hidden="true" className="text-xl font-light transition-transform group-open:rotate-45">+</span>
          </summary>
          <p className="pb-5 text-[15px] leading-7 text-brand-text/70">{a}</p>
        </details>
      ))}
    </div>
  );
}

export function SupportLines({ store }) {
  if (!store.supportEmail && !store.supportPhone) return <Link to="/contact-us" className="text-link">Contact us</Link>;
  return (
    <p>
      {store.supportEmail && <a className="text-link mr-6 break-all" href={`mailto:${store.supportEmail}`}>{store.supportEmail}</a>}
      {store.supportPhone && <a className="text-link" href={`tel:${store.supportPhone.replace(/\s+/g, "")}`}>{store.supportPhone}</a>}
    </p>
  );
}
