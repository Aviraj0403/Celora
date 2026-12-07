import React, { useState } from "react";
import { Link } from "react-router-dom";
import Axios from "../utils/Axios";
import OrderTrackingCard from "../components/Order/OrderTrackingCard";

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
    if (!searchValue.trim()) return;

    setLoading(true);
    setError(null);
    setOrder(null);
    setTrackingData(null);

    try {
      let response;
      if (searchType === "orderId") {
        response = await Axios.get(`/shipping/order/${searchValue}`);
      } else {
        response = await Axios.get(`/shipping/track/${searchValue}`);
      }

      if (response.data) {
        setOrder(response.data.order);
        setTrackingData(response.data.tracking);

        // Add to history
        const newHistory = [
          { id: searchValue, type: searchType, timestamp: Date.now() },
          ...searchHistory.filter(h => h.id !== searchValue)
        ].slice(0, 3);
        setSearchHistory(newHistory);
        localStorage.setItem("mv_tracking_history", JSON.stringify(newHistory));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Tracking information not found. Please check the number and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem("mv_tracking_history");
  };

  const options = [
    { value: "orderId", label: "Order ID" },
    { value: "awb", label: "Tracking number" },
  ];
  const steps = trackingData?.tracking_data?.track_status || [];

  return (
    <div className="section min-h-[70vh]">
      <div className="shell max-w-3xl">
        <h1 className="text-4xl md:text-5xl">Track your order</h1>
        <p className="lede mt-3">Enter your order ID, or the tracking number sent by the courier.</p>

        <form onSubmit={handleSearch} className="mt-8">
          <div className="flex gap-6 border-b border-brand-text/10" role="group" aria-label="Search by">
            {options.map((option) => (
              <button key={option.value} type="button" aria-pressed={searchType === option.value} onClick={() => setSearchType(option.value)}
                className={`-mb-px min-h-11 cursor-pointer border-b-2 text-sm font-medium ${searchType === option.value ? "border-accent text-accent" : "border-transparent text-brand-text/60"}`}>
                {option.label}
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="track-input" className="sr-only">{searchType === "orderId" ? "Order ID" : "Tracking number"}</label>
            <input id="track-input" type="text" value={searchValue} onChange={(e) => setSearchValue(e.target.value)} placeholder={searchType === "orderId" ? "Order ID" : "Tracking number"}
              className="h-12 w-full border border-brand-text/25 bg-white px-4 text-base outline-none focus:border-accent" />
            <button type="submit" disabled={loading || !searchValue.trim()} className="btn btn-solid shrink-0 disabled:opacity-50">{loading ? "Checking…" : "Track order"}</button>
          </div>
        </form>

        {searchHistory.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 text-sm">
            <span className="text-brand-text/60">Recent</span>
            {searchHistory.map((entry) => (
              <button key={entry.id} type="button" className="text-link cursor-pointer font-normal" onClick={() => { setSearchValue(entry.id); setSearchType(entry.type); }}>{entry.id.slice(-8)}</button>
            ))}
            <button type="button" onClick={clearHistory} className="min-h-11 cursor-pointer text-brand-text/60">Clear</button>
          </div>
        )}

        {error && <p role="alert" className="mt-6 border-l-2 border-rose-700 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</p>}

        {order && <div className="mt-10"><OrderTrackingCard order={order} /></div>}

        {trackingData && !order && (
          <section className="mt-10" aria-label="Delivery updates">
            <h2 className="text-2xl">Delivery updates</h2>
            {steps.length === 0 ? (
              <p className="lede mt-2">The courier has not shared any updates yet. Please check again later.</p>
            ) : (
              <ol className="mt-4 divide-y divide-brand-text/10">
                {steps.map((step, index) => (
                  <li key={index} className="py-4">
                    <p className="font-medium">{step.activity || step.current_status}</p>
                    <p className="mt-1 text-sm text-brand-text/60">{[step.location, step.date && new Date(step.date).toLocaleString("en-IN")].filter(Boolean).join(" · ")}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}

        <div className="mt-14 grid gap-8 border-t border-brand-text/10 pt-8 sm:grid-cols-2">
          <div>
            <h2 className="text-2xl">Finding your order ID</h2>
            <p className="lede mt-2">It is in your order confirmation and under My orders in your account.</p>
          </div>
          <div>
            <h2 className="text-2xl">Something wrong?</h2>
            <p className="lede mt-2">Tell us your order ID and what happened.</p>
            <Link to="/contact-us" className="text-link">Contact us</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackOrder;
