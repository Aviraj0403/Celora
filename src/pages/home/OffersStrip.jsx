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
    <section aria-label="Offers for you" className="rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-border/70 pb-3.5">
        <div>
          <p className="celora-eyebrow mb-0.5">Beauty Bank &amp; Promo Codes</p>
          <h2 className="font-sans text-lg font-bold leading-tight text-brand-text sm:text-xl">
            Exclusive Coupons for You
          </h2>
        </div>
        <span className="rounded-full bg-primary-50 px-3 py-1 text-[11px] font-semibold text-primary-700">
          Apply at Cart / Checkout
        </span>
      </div>
      <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1 scrollbar-hide">
        {offers.map((o) => {
          const left = timeLeft(o.endDate, now);
          const done = copied === o.code;
          return (
            <div
              key={o._id}
              className="relative w-68 shrink-0 snap-start overflow-hidden rounded-xl border border-primary-200 bg-gradient-to-br from-primary-50/75 to-surface p-3.5 sm:w-76"
            >
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-surface-plum text-primary-300" aria-hidden="true">
                  <Tag size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-base font-bold leading-tight text-brand-text">
                    {o.discountPercentage}% Off
                  </p>
                  <p className="mt-0.5 text-xs text-text-secondary line-clamp-2">
                    {o.minOrderAmount > 0 ? `Min order ₹${o.minOrderAmount}` : "No minimum spend"}
                    {o.maxDiscountAmount ? ` · Up to ₹${o.maxDiscountAmount}` : ""}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-primary-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => copy(o.code)}
                  aria-label={done ? `${o.code} copied` : `Copy code ${o.code}`}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-dashed border-primary-400 bg-surface px-2.5 font-mono text-xs font-bold tracking-wider text-primary-700 transition-colors hover:bg-primary-50 active:scale-95"
                >
                  {o.code}
                  {done ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                </button>
                <span className="text-[11px] font-medium text-text-muted" aria-live="polite">
                  {done ? "Copied!" : left || "Tap to copy"}
                </span>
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
