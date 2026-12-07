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

    setLoading(true);
    setError(null);
    setOrder(null);
    setTrackingData(null);

    try {
      const response = await Axios.get(
        searchType === "orderId" ? `/shipping/order/${encodeURIComponent(value)}` : `/shipping/track/${encodeURIComponent(value)}`,
      );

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
    <div className="min-h-[70vh] bg-brand-bg px-4 pb-14 pt-6 md:pt-14">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold md:text-4xl">Track your order</h1>
        <p className="mt-2 text-sm leading-6 text-brand-text/65">Enter your order ID, or the tracking number sent by the courier.</p>

        <form onSubmit={handleSearch} className="mt-5 rounded-2xl border border-primary-100 bg-white p-4 sm:p-6">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-primary-50 p-1" role="group" aria-label="Search by">
            {OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={searchType === option.value}
                onClick={() => setSearchType(option.value)}
                className={`min-h-10 rounded-lg text-sm font-medium transition-colors ${searchType === option.value ? "bg-white text-primary-700 shadow-sm" : "text-brand-text/60"}`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <label htmlFor="track-input" className="mt-4 block text-sm font-medium">{label}</label>
          <input
            id="track-input"
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            autoComplete="off"
            className="mt-1.5 h-12 w-full rounded-xl border border-primary-200 bg-white px-4 text-base outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
          <button
            type="submit"
            disabled={loading || !searchValue.trim()}
            className="mt-3 h-12 w-full rounded-xl bg-primary-600 text-sm font-semibold text-white transition-colors hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? "Checking…" : "Track order"}
          </button>

          {searchHistory.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-primary-100 pt-3 text-xs">
              <span className="text-brand-text/60">Recent</span>
              {searchHistory.map((entry) => (
                <button key={entry.id} type="button" onClick={() => { setSearchValue(entry.id); setSearchType(entry.type); }} className="min-h-9 rounded-full border border-primary-200 px-3 font-medium">
                  {entry.id.slice(-8)}
                </button>
              ))}
              <button type="button" onClick={clearHistory} className="ml-auto min-h-9 px-2 text-primary-700">Clear</button>
            </div>
          )}
        </form>

        {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}

        {order && <div className="mt-6"><OrderTrackingCard order={order} /></div>}

        {trackingData && !order && (
          <section className="mt-6 rounded-2xl border border-primary-100 bg-white p-4 sm:p-6" aria-label="Delivery updates">
            <h2 className="text-xl font-semibold">Delivery updates</h2>
            {steps.length === 0 ? (
              <p className="mt-2 text-sm text-brand-text/65">The courier has not shared any updates yet. Please check again later.</p>
            ) : (
              <ol className="mt-2 divide-y divide-primary-100">
                {steps.map((step, index) => (
                  <li key={index} className="py-3">
                    <p className="text-sm font-medium">{step.activity || step.current_status}</p>
                    <p className="mt-1 text-xs text-brand-text/60">{[step.location, step.date && new Date(step.date).toLocaleString("en-IN")].filter(Boolean).join(" · ")}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        <div className="mt-8 flex items-start gap-3">
          <PackageSearch size={20} strokeWidth={1.6} className="mt-0.5 shrink-0 text-primary-600" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-semibold">Where is my order ID?</h2>
            <p className="mt-1 text-sm leading-6 text-brand-text/65">It is in your order confirmation and under My orders in your account.</p>
            <Link to="/contact-us" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary-700">
              Contact us <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackOrder;
