import React, { useEffect, useMemo, useState } from "react";
import { Download, ChevronRight, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Axios from "../utils/Axios";
import { useAuth } from "../context/AuthContext";

// Dot colour + label colour for each order stage. Anything unknown falls back to neutral.
const STATUS = {
  Pending: { dot: "bg-amber-500", text: "text-amber-700" },
  Processing: { dot: "bg-sky-500", text: "text-sky-700" },
  Shipped: { dot: "bg-indigo-500", text: "text-indigo-700" },
  Delivered: { dot: "bg-emerald-500", text: "text-emerald-700" },
  Cancelled: { dot: "bg-rose-500", text: "text-rose-700" },
  Returned: { dot: "bg-rose-500", text: "text-rose-700" },
  "Refund Initiated": { dot: "bg-amber-500", text: "text-amber-700" },
  Refunded: { dot: "bg-slate-400", text: "text-slate-600" },
};
const NEUTRAL = { dot: "bg-slate-400", text: "text-text-secondary" };

const FILTERS = [
  { key: "all", label: "All", test: () => true },
  { key: "active", label: "On the way", test: (o) => ["Pending", "Processing", "Shipped"].includes(o.orderStatus) },
  { key: "delivered", label: "Delivered", test: (o) => o.orderStatus === "Delivered" },
  { key: "closed", label: "Cancelled & returns", test: (o) => ["Cancelled", "Returned", "Refund Initiated", "Refunded"].includes(o.orderStatus) },
];

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const day = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");
const hidePlaceholderShade = (c) => (c && !/^(default|standard)$/i.test(c) ? c : "");

function itemOf(line) {
  const product = line?.product || line?.productId || {};
  return {
    name: product.name || line?.name || "Product",
    image: product.pimages?.[0] || product.image || "/placeholder-product.png",
    size: line?.selectedVariant?.size,
    shade: hidePlaceholderShade(line?.selectedVariant?.color),
    qty: line?.quantity || 1,
  };
}

function OrderCard({ order, onTrack, onInvoice }) {
  const lines = (order.items || []).map(itemOf);
  const first = lines[0];
  const more = lines.length - 1;
  const status = STATUS[order.orderStatus] || NEUTRAL;
  const detail = [first?.size, first?.shade].filter(Boolean).join(" · ");

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-surface">
      <header className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5">
        <div className="min-w-0">
          <p className="break-all text-sm font-semibold leading-snug text-brand-text">Order #{order.orderID || String(order._id).slice(-8).toUpperCase()}</p>
          <p className="mt-0.5 text-xs text-text-muted">Placed {day(order.placedAt)}</p>
        </div>
        <span className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold ${status.text}`}>
          <span className={`h-2 w-2 rounded-full ${status.dot}`} aria-hidden="true" />
          {order.orderStatus}
        </span>
      </header>

      <div className="flex gap-3.5 px-4 py-4 sm:px-5">
        <div className="flex shrink-0 -space-x-3">
          {lines.slice(0, 3).map((l, i) => (
            <img
              key={i}
              src={l.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-16 w-16 rounded-xl border-2 border-surface bg-surface-muted object-cover sm:h-[72px] sm:w-[72px]"
            />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-sm font-medium leading-snug text-brand-text">{first?.name}</p>
          {detail && <p className="mt-0.5 text-xs text-text-muted">{detail}</p>}
          {more > 0 && <p className="mt-0.5 text-xs text-text-muted">and {more} more {more === 1 ? "item" : "items"}</p>}
        </div>
        <p className="shrink-0 text-sm font-semibold tabular-nums text-brand-text">{inr(order.totalAmount)}</p>
      </div>

      <footer className="flex items-center gap-2 border-t border-border px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={onInvoice}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-text-secondary transition-colors hover:text-primary-600"
        >
          <Download size={14} aria-hidden="true" />
          Invoice
        </button>
        <button
          type="button"
          onClick={onTrack}
          className="ml-auto inline-flex min-h-10 items-center gap-1 rounded-lg bg-surface-plum px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-700"
        >
          {["Delivered", "Cancelled", "Returned", "Refunded"].includes(order.orderStatus) ? "View order" : "Track order"}
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}

export default function Orders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await Axios.get("/orders/myorders");
        setOrders(res.data.orders || []);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setFailed(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const shown = useMemo(() => orders.filter(FILTERS.find((f) => f.key === filter).test), [orders, filter]);

  if (loading) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading orders">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-40 animate-pulse rounded-2xl border border-border bg-surface" />
        ))}
      </div>
    );
  }

  if (failed) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface px-6 py-14 text-center">
        <h2 className="font-serif text-2xl font-medium text-brand-text">We could not load your orders</h2>
        <p className="mt-2 text-sm text-text-secondary">Check your connection and try again.</p>
        <button type="button" onClick={() => window.location.reload()} className="celora-btn-primary mt-5 px-6 text-xs uppercase tracking-wider">
          Reload
        </button>
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface px-6 py-14 text-center">
        <Package size={28} strokeWidth={1.5} className="mx-auto text-text-muted" aria-hidden="true" />
        <h2 className="mt-3 font-serif text-2xl font-medium text-brand-text">No orders yet</h2>
        <p className="mt-1 text-sm text-text-secondary">When you place an order, it will show up here with its tracking.</p>
        <button type="button" onClick={() => navigate("/")} className="celora-btn-primary mt-5 px-6 text-xs uppercase tracking-wider">
          Start shopping
        </button>
      </div>
    );
  }

  return (
    <section className="max-w-3xl">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h1 className="font-serif text-2xl font-medium text-brand-text sm:text-3xl">Your orders</h1>
        <p className="text-xs text-text-muted">{orders.length} in total</p>
      </div>

      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-hide sm:mx-0 sm:px-0" role="tablist" aria-label="Filter orders">
        {FILTERS.map((f) => {
          const count = orders.filter(f.test).length;
          const on = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setFilter(f.key)}
              className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors ${
                on ? "border-surface-plum bg-surface-plum text-white" : "border-border bg-surface text-text-secondary hover:border-primary-300"
              }`}
            >
              {f.label}
              <span className={on ? "text-white/70" : "text-text-muted"}>{count}</span>
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-text-muted">No orders in this view.</p>
      ) : (
        <div className="space-y-4">
          {shown.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              onTrack={() => navigate(`/order/${order._id}`)}
              onInvoice={() => navigate(`/profile/invoice/${order._id}`)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
