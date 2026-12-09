import React, { useEffect, useState } from "react";
import { Check, Copy, Tag } from "lucide-react";
import useStoreModule from "../../hooks/useStoreModule";
import { getActiveOffers } from "../../services/offerApi";

const LONG_AGO = 60 * 86400000; // an offer ending later than this is "no end date": show no countdown

function timeLeft(end, now) {
  const ms = new Date(end).getTime() - now;
  if (!Number.isFinite(ms) || ms <= 0 || ms > LONG_AGO) return "";
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (d > 0) return `Ends in ${d}d ${h}h`;
  if (h > 0) return `Ends in ${h}h ${m}m`;
  return `Ends in ${Math.max(1, m)}m`;
}

function OffersInner() {
  const [offers, setOffers] = useState([]);
  const [copied, setCopied] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let live = true;
    getActiveOffers().then((list) => {
      if (live && Array.isArray(list)) setOffers(list.filter((o) => o.code && o.discountPercentage > 0));
    });
    return () => { live = false; };
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  if (offers.length === 0) return null;

  const copy = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const el = document.createElement("textarea");
      el.value = code;
      document.body.appendChild(el);
      el.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      el.remove();
    }
    setCopied(code);
    setTimeout(() => setCopied((c) => (c === code ? "" : c)), 2000);
  };

  return (
    <section aria-label="Offers for you">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="celora-eyebrow mb-1">Save on your order</p>
          <h2 className="font-sans text-xl font-bold leading-tight text-brand-text sm:text-2xl">Offers for you</h2>
        </div>
      </div>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide sm:mx-0 sm:px-0">
        {offers.map((o) => {
          const left = timeLeft(o.endDate, now);
          const done = copied === o.code;
          return (
            <div key={o._id} className="relative w-72 shrink-0 snap-start overflow-hidden rounded-2xl border border-dashed border-primary-300 bg-primary-50/60 p-4 sm:w-80">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-plum text-secondary-300" aria-hidden="true">
                  <Tag size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-xl font-medium leading-tight text-brand-text">{o.discountPercentage}% off</p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {o.minOrderAmount > 0 ? `On orders above ₹${o.minOrderAmount}` : "On your whole order"}
                    {o.maxDiscountAmount ? `, up to ₹${o.maxDiscountAmount}` : ""}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => copy(o.code)}
                  aria-label={done ? `${o.code} copied` : `Copy code ${o.code}`}
                  className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-primary-300 bg-surface px-3 font-mono text-sm font-semibold tracking-wider text-primary-700 transition-colors hover:bg-primary-50 active:scale-95"
                >
                  {o.code}
                  {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                </button>
                <span className="text-xs font-medium text-text-muted" aria-live="polite">{done ? "Copied" : left}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

// The offers module can be switched off for a store: then nothing is fetched or shown.
export default function OffersStrip() {
  const { enabled } = useStoreModule("offers");
  return enabled ? <OffersInner /> : null;
}
