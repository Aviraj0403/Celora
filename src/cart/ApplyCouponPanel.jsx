import React, { useState, useEffect } from "react";
import { X, Check, AlertCircle } from "lucide-react";
import { getActiveOffers, applyDiscount } from "../services/offerApi";

export default function ApplyCouponPanel({ isOpen, onClose, onApply, appliedCoupon, totalAmount }) {
  const [coupon, setCoupon] = useState("");    
  const [error, setError] = useState(null); // Error handling
  const [offers, setOffers] = useState([]); // List of active offers
  const [loading, setLoading] = useState(true); // Loading state for fetching offers
  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const activeOffers = await getActiveOffers(); // Fetch active offers
        setOffers(activeOffers);
      } catch (error) {
        console.error("Failed to fetch offers", error);
        setError("Failed to load offers.");
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      fetchOffers();
      setError(null); // Clear any previous errors when panel opens
    }
  }, [isOpen]);

  const handleApply = async (code, offerName = "") => {
    if (code.trim() !== "") {
      setLoading(true);  // Show loading state

      try {
        const discountResult = await applyDiscount(totalAmount, code);
        // console.log("Discount Result:", discountResult); // Debugging the result
        if (discountResult) {
          onApply(discountResult, code, offerName || code);
        } else {
          setError("Invalid coupon code or error applying discount.");
        }
      } catch (error) {
        console.error("Error applying discount:", error);
        setError("An error occurred while applying the coupon.");
      } finally {
        setLoading(false);  // Hide loading state after the request
      }
    } else {
      setError("Please enter a coupon code.");
    }
  };

  return (
    <div
      className={`fixed right-0 top-0 z-[200] h-full w-full bg-surface border-l border-border shadow-[-15px_0_45px_rgba(42,26,36,0.18)] sm:w-96 transform transition-transform duration-300 flex flex-col ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between bg-surface-plum p-5 text-white shrink-0">
        <div>
          <h2 className="font-serif text-xl font-medium text-white">Coupons &amp; Offers</h2>
          <p className="mt-0.5 text-[11px] text-white/70">Save more on your order</p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close offers drawer"
          className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
        >
          <X size={18} />
        </button>
      </div>

      {/* Content */}
      <div className="flex flex-col gap-4 overflow-y-auto p-5 flex-1">
        {appliedCoupon ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <div className="w-12 h-12 rounded-full bg-success-bg border border-success-border text-success-text flex items-center justify-center">
              <Check size={24} />
            </div>
            <p className="text-sm text-success-text font-semibold">
              Coupon "{appliedCoupon}" Applied Successfully!
            </p>
            <button
              onClick={onClose}
              className="mt-2 celora-btn-primary px-6 text-xs uppercase tracking-wider"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-danger-border bg-danger-bg p-3 text-xs font-medium text-danger-text">
                <AlertCircle size={17} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <p className="text-xs leading-relaxed text-text-secondary">
              Enter your coupon code or choose one of our active offers:
            </p>

            {/* Custom Coupon Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Enter coupon code"
                className="celora-input flex-1 text-sm"
              />
              <button
                onClick={() => handleApply(coupon)}
                className="celora-btn-primary px-4 text-xs uppercase tracking-wider shrink-0"
              >
                Apply
              </button>
            </div>

            {/* Loading State */}
            {loading && <p className="text-text-muted text-sm mt-2">Loading offers...</p>}

            {/* Active Offers Section */}
            <div className="mt-2 flex flex-col gap-3">
              {!loading && offers.length === 0 ? (
                <p className="text-text-secondary text-sm">No active offers available.</p>
              ) : (
                offers.map((offer) => (
                  <div
                    key={offer._id}
                    className="relative flex cursor-pointer items-center justify-between gap-3 celora-card celora-card-interactive p-4"
                    onClick={() => handleApply(offer.code, offer.name)}
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold tracking-wider text-primary-700 uppercase">
                        {offer.code}
                      </span>
                      <span className="text-text-secondary text-xs mt-0.5 line-clamp-2">
                        {offer.name} — {offer.discountPercentage}% off
                      </span>
                    </div>
                    <button className="rounded-lg bg-primary-50 border border-primary-200 px-3 py-1.5 text-xs font-semibold text-primary-700 transition hover:bg-primary-600 hover:text-white shrink-0">
                      Apply
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
