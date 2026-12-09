import React, { useState, useEffect } from "react";
import {
  ExternalLink,
  RefreshCw,
  Package,
  Truck,
  MapPin,
  Clock,
  Phone,
  Activity,
  CheckCircle,
  Copy,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import Axios from "../../utils/Axios";
import useStoreProfile, { whatsappLink } from "../../hooks/useStoreProfile";
import OrderStatusBadge from "./OrderStatusBadge";
import TrackingTimeline from "../Shiprocket/TrackingTimeline";

/* ─────────────────────────────────────────────────────────
   Tracking-step definitions
   ───────────────────────────────────────────────────────── */
const TRACKING_STEPS = [
  { key: "ordered", label: "Order Placed", icon: Package },
  { key: "processing", label: "Processing", icon: RefreshCw },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "out", label: "Out for Delivery", icon: MapPin },
  { key: "delivered", label: "Delivered", icon: CheckCircle },
];

/**
 * Maps a Shiprocket / internal status string → step index (0-based)
 */
function resolveStepIndex(orderStatus = "", shiprocketStatus = "") {
  const os = typeof orderStatus === 'string' ? orderStatus : "";
  const ss = typeof shiprocketStatus === 'string' ? shiprocketStatus : "";
  const s = (ss || os).toLowerCase();
  if (s.includes("deliver")) return 4;
  if (s.includes("out")) return 3;
  if (s.includes("ship") || s.includes("transit") || s.includes("dispatch")) return 2;
  if (s.includes("process") || s.includes("manifest") || s.includes("hub")) return 1;
  return 0;
}

/* ─────────────────────────────────────────────────────────
   Sub-component: Visual progress stepper
   ───────────────────────────────────────────────────────── */
const TrackingProgress = ({ orderStatus, shiprocketStatus }) => {
  const currentStep = resolveStepIndex(orderStatus, shiprocketStatus);

  return (
    <div className="w-full">
      {/* Desktop: horizontal stepper */}
      <div className="hidden sm:flex items-center w-full">
        {TRACKING_STEPS.map((step, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;
          const Icon = step.icon;

          return (
            <React.Fragment key={step.key}>
              {idx > 0 && (
                <div
                  className={`flex-1 h-0.5 mx-1 transition-colors duration-500 ${isDone ? "bg-primary-500" : "bg-gray-200"
                    }`}
                />
              )}
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${isDone
                    ? "bg-primary-600 text-white"
                    : isCurrent
                      ? "bg-surface-plum text-white ring-4 ring-primary-100"
                      : "bg-surface-muted text-text-muted"
                    }`}
                >
                  <Icon size={16} />
                </div>
                <span
                  className={`text-[11px] font-semibold text-center leading-tight max-w-[68px] ${isCurrent ? "text-brand-text" : isDone ? "text-primary-700" : "text-text-muted"
                    }`}
                >
                  {step.label}
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Mobile: vertical stepper (more readable on small screens) */}
      <div className="flex sm:hidden flex-col gap-0">
        {TRACKING_STEPS.map((step, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex items-start gap-3">
              {/* Left column: icon + connector line */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${isDone
                    ? "bg-primary-600 text-white"
                    : isCurrent
                      ? "bg-surface-plum text-white ring-2 ring-primary-200"
                      : "bg-surface-muted text-text-muted"
                    }`}
                >
                  <Icon size={14} />
                </div>
                {idx < TRACKING_STEPS.length - 1 && (
                  <div
                    className={`w-0.5 h-6 my-0.5 ${isDone ? "bg-primary-500" : "bg-border"}`}
                  />
                )}
              </div>

              {/* Right column: label */}
              <div className="pt-1.5 pb-4">
                <p
                  className={`text-xs font-semibold ${isCurrent ? "text-brand-text" : isDone ? "text-primary-700" : "text-text-muted"
                    }`}
                >
                  {step.label}
                </p>
                {isCurrent && (
                  <p className="text-[11px] text-primary-600 font-medium mt-0.5">Current status</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────────────────
   Main component
   ───────────────────────────────────────────────────────── */
const OrderTrackingCard = ({ order }) => {
  const [copied, setCopied] = useState(false);
  const shipping = order.shipping || {};
  const shiprocket = shipping.shiprocket || {};
  const store = useStoreProfile();
  const supportChat = whatsappLink(store.social.whatsapp, `Help with order ${order.orderID || order._id}`);

  const copyToClipboard = () => {
    if (!shiprocket.awb_code) return;
    navigator.clipboard.writeText(shiprocket.awb_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const estimatedDay = shipping.estimated_delivery
    ? new Date(shipping.estimated_delivery).toLocaleDateString("en-IN", { weekday: "long" })
    : "Soon";
  const estimatedDate = shipping.estimated_delivery
    ? new Date(shipping.estimated_delivery).toLocaleDateString("en-IN", { month: "short", day: "numeric" })
    : null;

  // Headline follows the real order status instead of always promising an arrival.
  const status = String(order.orderStatus || "");
  const courierStatus = typeof shiprocket.current_status === "string" ? shiprocket.current_status : "";
  const HEADLINES = {
    Delivered: ["Delivered", "", "Your order has been delivered"],
    Cancelled: ["Order", "cancelled", "This order was cancelled"],
    Returned: ["Order", "returned", "This order was returned"],
    "Refund Initiated": ["Refund", "initiated", "Your refund is on its way"],
    Refunded: ["Order", "refunded", "Your refund has been processed"],
    Pending: ["Order", "received", "We are confirming your order"],
    Processing: ["Getting", "packed", "We are preparing your order"],
  };
  const fixed = HEADLINES[status];
  const subLine = courierStatus || (fixed ? fixed[2] : status === "Shipped" ? "Handed to the courier" : "Hub Processing");

  return (
    <div className="celora-card overflow-hidden">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-surface-plum px-5 py-6 sm:px-8 sm:py-7">
        <div className="relative z-10 flex flex-col gap-4">
          {/* Live tag */}
          <div className="self-start inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-[11px] font-semibold uppercase tracking-wider text-secondary-300 border border-white/15">
            <Activity size={11} />
            Live Tracking
          </div>

          {/* Title row */}
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-white leading-tight">
                {fixed ? fixed[0] : "Arriving"}{" "}
                <span className="italic text-secondary-300">
                  {fixed ? fixed[1] : estimatedDay}
                </span>
              </h2>
              <div className="flex items-center gap-3 mt-2 flex-wrap">
                {estimatedDate && !fixed && (
                  <span className="px-3 py-1 bg-primary-600 text-white rounded-lg text-[11px] font-semibold uppercase tracking-wider">
                    {estimatedDate}
                  </span>
                )}
                <p className="text-white/75 text-xs font-medium flex items-center gap-1.5">
                  <Clock size={13} />
                  {subLine}
                </p>
              </div>
            </div>

            <OrderStatusBadge
              status={order.orderStatus}
              shiprocketStatus={shiprocket.current_status}
              size="sm"
            />
          </div>

          {/* AWB / tracking code */}
          {shiprocket.awb_code && (
            <div className="flex items-center justify-between bg-black/25 border border-white/15 rounded-xl px-4 py-3 gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-white/60 uppercase tracking-wider mb-0.5">
                  AWB / Tracking No.
                </p>
                <p className="text-white font-mono text-sm sm:text-base font-semibold truncate">
                  {shiprocket.awb_code}
                </p>
              </div>
              <button
                onClick={copyToClipboard}
                className={`shrink-0 px-3 py-2 rounded-lg transition-colors text-xs font-semibold flex items-center gap-1.5 ${copied
                  ? "bg-success-bg text-success-text"
                  : "bg-white/10 text-white hover:bg-white/20"
                  }`}
              >
                {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                <span>{copied ? "Copied!" : "Copy"}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Progress stepper ───────────────────────────────── */}
      <div className="px-5 py-5 sm:px-8 sm:py-6 border-b border-border bg-surface-muted/40">
        <TrackingProgress
          orderStatus={order.orderStatus}
          shiprocketStatus={shiprocket.current_status}
        />
      </div>

      {/* ── Body ───────────────────────────────────────────── */}
      <div className="px-5 py-5 sm:px-8 sm:py-6 space-y-6">

        {/* Shipment contents */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-sans text-xs font-semibold text-brand-text uppercase tracking-wider">
              Shipment Contents
            </h3>
            <span className="text-[11px] font-semibold text-text-secondary bg-surface-muted px-2.5 py-0.5 rounded-full">
              {order.items?.length || 0} item{order.items?.length !== 1 ? "s" : ""}
            </span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {order.items?.map((item, idx) => {
              const productData = item.product || item.productId || {};
              const imageUrl = productData.pimages?.[0] || productData.image || "/placeholder-product.png";
              return (
                <div key={idx} className="shrink-0 relative group">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-surface-muted/45 rounded-xl border border-border overflow-hidden p-1">
                    <img
                      src={imageUrl}
                      alt={item.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-surface rounded-full shadow-xs border border-border flex items-center justify-center text-[10px] font-semibold text-brand-text">
                    ×{item.quantity}
                  </div>
                </div>
              );
            })}
            {(!order.items || order.items.length === 0) && (
              <div className="flex items-center gap-3 p-4 bg-primary-50 rounded-xl border border-dashed border-primary-200 w-full">
                <Package className="text-primary-600 shrink-0" size={20} />
                <p className="text-primary-700 font-medium text-xs">Item details loading from hub…</p>
              </div>
            )}
          </div>
        </div>

        {/* Info cards: responsive grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-border">

          {/* Delivery address */}
          <div className="bg-surface-muted/45 rounded-xl p-4 border border-border">
            <div className="flex items-center gap-2 text-primary-600 mb-2">
              <MapPin size={14} />
              <span className="text-[11px] font-semibold uppercase tracking-wider">Delivering To</span>
            </div>
            <p className="font-semibold text-brand-text text-sm">{order.shippingAddress?.name}</p>
            <p className="text-xs text-text-secondary leading-relaxed mt-0.5">
              {order.shippingAddress?.street}, {order.shippingAddress?.city}<br />
              {order.shippingAddress?.state} – {order.shippingAddress?.postalCode}
            </p>
            {order.shippingAddress?.phoneNumber && (
              <div className="flex items-center gap-1.5 mt-2">
                <Phone size={11} className="text-text-muted" />
                <span className="text-[11px] font-medium text-text-secondary">{order.shippingAddress.phoneNumber}</span>
              </div>
            )}
          </div>

          {/* Logistics info */}
          <div className="bg-surface-muted/45 rounded-xl p-4 border border-border">
            <div className="flex items-center gap-2 text-secondary-700 mb-2">
              <Truck size={14} />
              <span className="text-[11px] font-semibold uppercase tracking-wider">Carrier</span>
            </div>
            <p className="font-semibold text-brand-text text-sm">{shipping.courier?.name || "Courier partner"}</p>
            <p className="text-xs text-text-secondary mt-1">Standard delivery</p>
          </div>

          {/* Payment */}
          <div className="bg-surface-muted/45 rounded-xl p-4 border border-border">
            <div className="flex items-center gap-2 text-success-text mb-2">
              <CheckCircle size={14} />
              <span className="text-[11px] font-semibold uppercase tracking-wider">Payment</span>
            </div>
            <p className="text-lg font-semibold text-brand-text tabular-nums">₹{order.totalAmount?.toLocaleString()}</p>
            <span className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${order.paymentStatus === "Paid"
              ? "bg-success-bg text-success-text border-success-border"
              : "bg-primary-50 text-primary-700 border-primary-200"
              }`}>
              {order.paymentStatus === "Paid" ? "Paid" : "Cash on Delivery"}
            </span>
          </div>
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {supportChat ? (
            <a
              href={supportChat}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 celora-btn-primary text-xs uppercase tracking-wider"
            >
              <MessageCircle size={15} />
              WhatsApp Support
            </a>
          ) : (
            <Link
              to="/contact-us"
              className="flex-1 celora-btn-primary text-xs uppercase tracking-wider"
            >
              <MessageCircle size={15} />
              Contact support
            </Link>
          )}
          {shiprocket.awb_code && (
            <a
              href={`https://shiprocket.co/tracking/${shiprocket.awb_code}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 celora-btn-secondary text-xs uppercase tracking-wider"
            >
              <ExternalLink size={15} />
              Track on Shiprocket
              <ChevronRight size={14} />
            </a>
          )}
        </div>

        {/* ── Live Timeline ─────────────────────────────────── */}
        {shiprocket.awb_code && (
          <div className="pt-2">
            <TrackingTimeline order={order} />
          </div>
        )}

      </div>
    </div>
  );
};

export default OrderTrackingCard;
