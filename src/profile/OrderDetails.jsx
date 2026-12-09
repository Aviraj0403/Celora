import React from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import useStoreProfile, { whatsappLink } from "../hooks/useStoreProfile";
import { Download, ArrowLeft, MessageCircle, RefreshCcw, Package } from "lucide-react";
import TrackingTimeline from "../components/Shiprocket/TrackingTimeline";
import OrderTrackingCard from "../components/Order/OrderTrackingCard";
import OrderStatusBadge from "../components/Order/OrderStatusBadge";
import useOrderTracking from "../hooks/useOrderTracking";
import ReturnRequestCard from "../components/Order/ReturnRequestCard";

export default function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const store = useStoreProfile();

  const { order, loading, error } = useOrderTracking(orderId);

  /* ── Loading / Error states ── */
  if (loading) {
    return (
      <div className="min-h-[70vh] bg-brand-bg flex flex-col items-center justify-center gap-4 p-6">
        <div className="w-10 h-10 rounded-full border-3 border-primary-600 border-t-transparent animate-spin" />
        <p className="text-text-secondary font-medium text-sm">Fetching your order…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[70vh] bg-brand-bg flex flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="celora-card p-8 max-w-sm w-full">
          <Package size={36} className="text-primary-600 mx-auto mb-3" />
          <p className="text-brand-text font-medium mb-4">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="celora-btn-primary text-xs uppercase tracking-wider"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[70vh] bg-brand-bg flex flex-col items-center justify-center gap-4 p-6 text-center">
        <div className="celora-card p-8 max-w-sm w-full">
          <Package size={36} className="text-text-muted mx-auto mb-3" />
          <p className="font-serif text-xl font-medium text-brand-text mb-4">Order not found</p>
          <button
            onClick={() => navigate(-1)}
            className="celora-btn-primary text-xs uppercase tracking-wider"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const handleDownloadInvoice = () => {
    const blob = new Blob([`Invoice for ${order._id}`], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${order._id}-invoice.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-brand-bg min-h-screen pb-24 md:pb-14">

      {/* ── Sticky top bar ── */}
      <div className="sticky top-[57px] md:top-[var(--celora-header-h,141px)] z-30 bg-surface/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center justify-between gap-3">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-primary-700 font-medium text-sm hover:text-primary-600 transition-colors"
        >
          <ArrowLeft size={17} />
          <span className="hidden xs:inline">Back</span>
        </button>
        <div className="text-center min-w-0 flex-1">
          <p className="text-[11px] text-text-muted font-medium uppercase tracking-wider truncate">Order ID</p>
          <p className="text-xs font-mono font-semibold text-brand-text truncate">{order.orderID || order._id}</p>
        </div>
        <OrderStatusBadge
          status={order.orderStatus}
          shiprocketStatus={order.shipping?.shiprocket?.current_status}
          size="sm"
        />
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-6 space-y-5">

        {/* ── Order summary header card ── */}
        <div className="celora-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1">Placed on</p>
              <p className="text-sm font-semibold text-brand-text">
                {new Date(order.placedAt).toLocaleDateString("en-IN", {
                  day: "numeric", month: "long", year: "numeric"
                })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-1">Total</p>
              <p className="text-lg font-semibold text-primary-700 tabular-nums">₹{order.totalAmount?.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* ── Items ── */}
        <div className="celora-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border flex items-center justify-between bg-surface-muted/35">
            <h2 className="font-sans text-xs font-semibold text-brand-text uppercase tracking-wider">Items</h2>
            <span className="text-[11px] font-semibold text-text-secondary bg-surface border border-border px-2.5 py-0.5 rounded-full">
              {order.items?.length || 0}
            </span>
          </div>
          <div className="divide-y divide-border">
            {order.items?.map((item, idx) => {
              const product = item.product || item.productId || {};
              const img = product.pimages?.[0] || product.image || "/placeholder-product.png";
              return (
                <div key={idx} className="flex items-center gap-3.5 p-4">
                  <img
                    src={img}
                    alt={product.name || item.name}
                    className="w-16 h-16 object-contain rounded-xl shrink-0 bg-surface-muted/45 border border-border p-1"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-brand-text line-clamp-2 leading-snug">
                      {product.name || item.name}
                    </p>
                    {item.selectedVariant?.size && (
                      <p className="text-xs text-text-muted mt-0.5">
                        Size: {item.selectedVariant.size}
                      </p>
                    )}
                    <p className="text-sm font-semibold text-primary-700 mt-1 tabular-nums">
                      ₹{item.selectedVariant?.price?.toLocaleString() || "—"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="text-xs text-text-muted font-medium">×{item.quantity}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Tracking Card ── */}
        <OrderTrackingCard order={order} />

        {/* ── Tracking Timeline ── */}
        <TrackingTimeline order={order} />

        {/* ── Payment summary ── */}
        <div className="celora-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-border bg-surface-muted/35">
            <h2 className="font-sans text-xs font-semibold text-brand-text uppercase tracking-wider">Payment</h2>
          </div>
          <div className="p-5 space-y-2.5">
            {[
              { label: "Method", value: order.paymentMethod },
              { label: "Status", value: order.paymentStatus },
              { label: "Shipping", value: `₹${order.shipping?.charges ?? 80}` },
              order.discountAmount > 0 && { label: "Discount", value: `-₹${order.discountAmount}`, highlight: "text-success-text" },
            ].filter(Boolean).map((row, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="text-xs font-medium text-text-secondary">{row.label}</span>
                <span className={`text-xs font-semibold ${row.highlight || "text-brand-text"}`}>{row.value}</span>
              </div>
            ))}
            <div className="pt-2.5 border-t border-dashed border-border-strong flex items-center justify-between">
              <span className="text-sm font-semibold text-brand-text">Total</span>
              <span className="text-base font-semibold text-primary-700 tabular-nums">₹{order.totalAmount?.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* ── Action buttons ── */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={handleDownloadInvoice}
            className="celora-card celora-card-interactive flex flex-col items-center gap-1.5 py-3.5 text-brand-text active:scale-[0.98]"
          >
            <Download size={18} className="text-primary-600" />
            <span className="text-[11px] font-semibold uppercase tracking-wider">Invoice</span>
          </button>
          {(() => {
            const chat = whatsappLink(store.social.whatsapp, `Hi, I need help with my order ${order.orderID || order._id}`);
            const cls = "celora-card celora-card-interactive flex flex-col items-center gap-1.5 py-3.5 text-brand-text active:scale-[0.98]";
            const content = (
              <>
                <MessageCircle size={18} className="text-success-text" />
                <span className="text-[11px] font-semibold uppercase tracking-wider">Support</span>
              </>
            );
            return chat
              ? <a href={chat} target="_blank" rel="noopener noreferrer" className={cls}>{content}</a>
              : <Link to="/contact-us" className={cls}>{content}</Link>;
          })()}
          <button
            onClick={() => navigate(`/`)}
            className="celora-card celora-card-interactive flex flex-col items-center gap-1.5 py-3.5 text-brand-text active:scale-[0.98]"
          >
            <RefreshCcw size={18} className="text-secondary-600" />
            <span className="text-[11px] font-semibold uppercase tracking-wider">Reorder</span>
          </button>
        </div>

        <ReturnRequestCard orderId={order._id || orderId} orderStatus={order.orderStatus || order.status} />

      </div>
    </div>
  );
}
