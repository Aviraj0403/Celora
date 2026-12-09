import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X, Check, AlertCircle, Tag } from "lucide-react";
import { getActiveOffers, applyDiscount } from "../services/offerApi";
import { formatINR } from "../utils/money";

// Coupon drawer used by the cart and the checkout page.
// Rendered in a portal above the header / bottom nav / chat widgets, with a backdrop, Esc-to-close and
// body scroll lock. Bottom sheet on phones, right-hand drawer from `sm` up.
export default function ApplyCouponPanel({ isOpen, onClose, onApply, appliedCoupon, totalAmount }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(null);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;
    setError(null);
    setLoading(true);
    getActiveOffers()
      .then((list) => { if (!cancelled) setOffers(Array.isArray(list) ? list : []); })
      .catch(() => { if (!cancelled) { setOffers([]); setError("Could not load offers. You can still enter a code."); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [isOpen]);

  // Esc closes; page behind does not scroll while the drawer is open.
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => { if (e.key === "Escape") onClose?.(); };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  const handleApply = async (rawCode, offer = null) => {
    const value = String(rawCode || "").trim();
    if (!value) { setError("Please enter a coupon code."); return; }
    setApplying(true);
    setError(null);
    try {
      const result = await applyDiscount(Number(totalAmount) || 0, value);
      if (!result) { setError("This coupon is not valid right now."); return; }
      onApply?.(result, value, offer);
    } catch (err) {
      setError(err?.response?.data?.message || "This coupon is not valid for your order.");
    } finally {
      setApplying(false);
    }
  };

  const minOk = (o) => !(Number(o.minOrderAmount) > 0) || Number(totalAmount) >= Number(o.minOrderAmount);

  return createPortal(
    <div className="fixed inset-0 z-[10050]" role="dialog" aria-modal="true" aria-label="Coupons and offers">
      <button
        type="button"
        aria-label="Close coupons"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-[#2A1A24]/55"
      />
      <div className="absolute inset-x-0 bottom-0 flex max-h-[85vh] flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-[0_-12px_40px_rgba(42,26,36,0.22)] sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-96 sm:rounded-none sm:border-y-0 sm:border-r-0">
        <div className="flex shrink-0 items-center justify-between bg-surface-plum p-5 text-white">
          <div>
            <h2 className="font-serif text-xl font-medium text-white">Coupons &amp; Offers</h2>
            <p className="mt-0.5 text-[11px] text-white/70">Save more on your order</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close coupons"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5 pb-8">
          {appliedCoupon && (
            <div className="flex items-center gap-3 rounded-xl border border-success-border bg-success-bg p-3.5">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-success-text"><Check size={16} /></span>
              <p className="text-sm font-semibold text-success-text">"{appliedCoupon}" is applied</p>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-danger-border bg-danger-bg p-3 text-xs font-medium text-danger-text" role="alert">
              <AlertCircle size={17} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form
            className="flex gap-2"
            onSubmit={(e) => { e.preventDefault(); handleApply(code); }}
          >
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              aria-label="Coupon code"
              autoCapitalize="characters"
              className="celora-input min-w-0 flex-1 text-sm"
            />
            <button type="submit" disabled={applying} className="celora-btn-primary shrink-0 px-4 text-xs uppercase tracking-wider disabled:opacity-60">
              {applying ? "..." : "Apply"}
            </button>
          </form>

          <div className="flex flex-col gap-3">
            <p className="celora-eyebrow">Available offers</p>
            {loading && <p className="text-sm text-text-muted">Loading offers...</p>}
            {!loading && offers.length === 0 && (
              <p className="text-sm text-text-secondary">No offers are running right now.</p>
            )}
            {offers.map((offer) => {
              const ok = minOk(offer);
              const isApplied = appliedCoupon && appliedCoupon === offer.code;
              return (
                <div key={offer._id || offer.code} className={`celora-card flex items-center justify-between gap-3 p-4 ${ok ? "" : "opacity-70"}`}>
                  <div className="min-w-0">
                    <span className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-primary-700">
                      <Tag size={14} className="shrink-0" /> {offer.code}
                    </span>
                    <span className="mt-0.5 block text-xs text-text-secondary">
                      {offer.name ? `${offer.name} — ` : ""}{offer.discountPercentage}% off
                      {Number(offer.maxDiscountAmount) > 0 ? ` (up to ${formatINR(offer.maxDiscountAmount, { whole: true })})` : ""}
                    </span>
                    {Number(offer.minOrderAmount) > 0 && (
                      <span className={`mt-0.5 block text-[11px] ${ok ? "text-text-muted" : "text-danger-text"}`}>
                        {ok ? "" : "Add more items — "}Min order {formatINR(offer.minOrderAmount, { whole: true })}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={!ok || applying || isApplied}
                    onClick={() => handleApply(offer.code, offer)}
                    className="shrink-0 rounded-lg border border-primary-200 bg-primary-50 px-3.5 py-2 text-xs font-semibold text-primary-700 transition hover:bg-primary-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isApplied ? "Applied" : "Apply"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
