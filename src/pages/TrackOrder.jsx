import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, PackageSearch } from "lucide-react";
import Axios from "../utils/Axios";
import OrderTrackingCard from "../components/Order/OrderTrackingCard";

const OPTIONS = [
  { value: "orderId", label: "Order ID" },
  { value: "awb", label: "Tracking number" },
];

const TrackOrder = () => {
  const [searchType, setSearchType] = useState("orderId"); // orderId or awb
  const [searchValue, setSearchValue] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState(null);
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [searchHistory, setSearchHistory] = useState(() => {
    try {
      // One-time migration of the legacy key to the current key.
      const legacy = localStorage.getItem("gk_tracking_history");
      if (legacy !== null) {
        if (localStorage.getItem("mv_tracking_history") === null) localStorage.setItem("mv_tracking_history", legacy);
        localStorage.removeItem("gk_tracking_history");
      }
      const saved = localStorage.getItem("mv_tracking_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    const value = searchValue.trim();
    if (!value) return;
    const digits = phone.replace(/\D/g, "").slice(-10);
    if (searchType === "orderId" && digits.length < 10) {
      setError("Enter the 10-digit phone number used on the order.");
      return;
    }

    setLoading(true);
    setError(null);
    setOrder(null);
    setTrackingData(null);

    try {
      const response = searchType === "orderId"
        ? await Axios.post("/orders/track-public", { orderId: value, phone: digits })
        : await Axios.get(`/shipping/track/${encodeURIComponent(value)}`);

      if (response.data) {
        setOrder(response.data.order);
        setTrackingData(response.data.tracking);

        const newHistory = [
          { id: value, type: searchType, timestamp: Date.now() },
          ...searchHistory.filter((h) => h.id !== value),
        ].slice(0, 3);
        setSearchHistory(newHistory);
        localStorage.setItem("mv_tracking_history", JSON.stringify(newHistory));
      }
    } catch (err) {
      setError(err.response?.data?.message || "We could not find that. Please check the number and try again.");
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("mv_tracking_history");
  };

  const label = OPTIONS.find((option) => option.value === searchType).label;
  const steps = trackingData?.tracking_data?.track_status || [];

  return (
    <div className="min-h-[75vh] bg-brand-bg px-4 pb-24 md:pb-16 pt-6 sm:pt-10">
      <div className="mx-auto max-w-2xl">
        <p className="celora-eyebrow mb-1.5">Order Status</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-brand-text">Track your order</h1>
        <p className="mt-2 text-sm leading-relaxed text-text-secondary">Enter your order ID, or the tracking number sent by the courier.</p>

        <form onSubmit={handleSearch} className="mt-6 celora-card p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface-muted p-1" role="group" aria-label="Search by">
            {OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={searchType === option.value}
                onClick={() => setSearchType(option.value)}
                className={`min-h-10 rounded-lg text-sm font-medium transition-colors ${searchType === option.value ? "bg-surface text-primary-700 shadow-xs" : "text-text-secondary"}`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <label htmlFor="track-input" className="mt-4 block text-xs font-semibold uppercase tracking-wider text-text-secondary">{label}</label>
          <input
            id="track-input"
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            autoComplete="off"
            placeholder={searchType === "orderId" ? "e.g. ORD-00005-20260101-0001" : "Enter courier tracking number"}
            className="mt-1.5 celora-input text-sm"
          />
          {searchType === "orderId" && (
            <>
              <label htmlFor="track-phone" className="mt-4 block text-xs font-semibold uppercase tracking-wider text-text-secondary">Phone number on the order</label>
              <input
                id="track-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, "").slice(0, 16))}
                placeholder="10-digit mobile number"
                className="mt-1.5 celora-input text-sm"
              />
            </>
          )}
          <button
            type="submit"
            disabled={loading || !searchValue.trim() || (searchType === "orderId" && phone.replace(/\D/g, "").length < 10)}
            className="mt-3 w-full celora-btn-primary py-3 text-xs uppercase tracking-wider"
          >
            {loading ? "Checking…" : "Track order"}
          </button>

          {searchHistory.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs">
              <span className="text-text-muted">Recent</span>
              {searchHistory.map((entry) => (
                <button key={entry.id} type="button" onClick={() => { setSearchValue(entry.id); setSearchType(entry.type); }} className="min-h-8 rounded-full border border-border-strong bg-surface px-3 font-medium text-brand-text hover:border-primary-400">
                  {entry.id.slice(-8)}
                </button>
              ))}
              <button type="button" onClick={clearHistory} className="ml-auto min-h-8 px-2 text-primary-700 hover:underline">Clear</button>
            </div>
          )}
        </form>

        {error && <p role="alert" className="mt-4 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger-text">{error}</p>}

        {order && <div className="mt-6"><OrderTrackingCard order={order} /></div>}

        {trackingData && !order && (
          <section className="mt-6 celora-card p-5 sm:p-6" aria-label="Delivery updates">
            <h2 className="font-serif text-xl font-medium text-brand-text">Delivery updates</h2>
            {steps.length === 0 ? (
              <p className="mt-2 text-sm text-text-secondary">The courier has not shared any updates yet. Please check again later.</p>
            ) : (
              <ol className="mt-3 divide-y divide-border">
                {steps.map((step, index) => (
                  <li key={index} className="py-3">
                    <p className="text-sm font-medium text-brand-text">{step.activity || step.current_status}</p>
                    <p className="mt-1 text-xs text-text-muted">{[step.location, step.date && new Date(step.date).toLocaleString("en-IN")].filter(Boolean).join(" · ")}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        <div className="mt-8 flex items-start gap-3">
          <PackageSearch size={20} strokeWidth={1.6} className="mt-0.5 shrink-0 text-primary-600" aria-hidden="true" />
          <div>
            <h2 className="font-sans text-base font-semibold text-brand-text">Where is my order ID?</h2>
            <p className="mt-1 text-sm leading-relaxed text-text-secondary">It is in your order confirmation and under My orders in your account.</p>
            <Link to="/contact-us" className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-primary-700 hover:text-primary-600 mt-1">
              Contact us <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackOrder;
