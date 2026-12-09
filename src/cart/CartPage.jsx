import React, { useState } from "react";
import useStoreModule from "../hooks/useStoreModule";
import { ArrowLeft, LoaderCircle, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, Truck, X } from "lucide-react";
import ApplyCouponPanel from "./ApplyCouponPanel";
import { useNavigate } from "react-router-dom";
import { useCartActions } from "../hooks/useCartActions";
import { useAuth } from "../context/AuthContext";
import usePageMeta from "../hooks/usePageMeta";
import { formatINR } from "../utils/money";

import { productPath } from "../utils/productPath";
import GrowthSlot from "../growth/GrowthSlot";

export default function CartPage() {
  const { enabled: offersEnabled } = useStoreModule("offers");
  usePageMeta({ title: "Your Cart | Celora", description: "Review the items in your Celora cart.", noindex: true });
  const [couponOpen, setCouponOpen] = useState(false);
  const [coupon, setCoupon] = useState({
    applied: false,
    code: "",
    name: "",
    discountPercentage: null,
    maxDiscountAmount: null,
  });
  const navigate = useNavigate();

  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalAmount,
    totalItems,
    loading,
    error: cartError,
  } = useCartActions();

  // console.log("Cart Items:", cartItems); // Debugging
  const { cartSyncing, user } = useAuth();

  // Shipping is priced by the server (product weight + address) at checkout; no estimate is shown here.

  // Calculate discount based on the coupon's discount percentage and max discount cap
  const calculateDiscount = () => {
    if (!coupon.discountPercentage) return 0;

    // Calculate the discount based on the totalAmount
    const discountAmount = (totalAmount * coupon.discountPercentage) / 100;

    // Cap the discount to the max discount allowed
    const cap = Number(coupon.maxDiscountAmount);
    // A null/0 cap means "no cap".
    return cap > 0 ? Math.min(discountAmount, cap) : discountAmount;
  };

  // Calculate the final amount after applying the discount and shipping
  const finalAmount = totalAmount - calculateDiscount();

  const handleIncrement = (id, size, color) => {
    const item = cartItems.find((i) => i.id === id && i.size === size && i.color === color);
    // console.log("Incrementing item:", id, size, color, item);
    if (item) updateQuantity(id, size, color, item.quantity + 1);
  };

  // Handle decrementing item quantity
  const handleDecrement = (id, size, color) => {
    const item = cartItems.find((i) => i.id === id && i.size === size && i.color === color);
    if (!item) return;

    if (item.quantity <= 1) {
      removeFromCart(id, size, color);
    } else {
      updateQuantity(id, size, color, item.quantity - 1);
    }
  };

  // Handle item removal from the cart
  const handleRemoveItem = (id, size, color) => {
    // console.log("Removing item:", id, size, color);
    removeFromCart(id, size, color);
  };

  // Handle clearing the cart
  const handleClearCart = () => {
    clearCart();
    handleCouponRemove();
  };

  // Handle applying a coupon
  const handleCouponApply = (response, code, offer) => {
    // Server reply shape can vary; fall back to the offer card the shopper picked.
    const d = response?.offerDetails || response?.offer || {};
    setCoupon({
      applied: true,
      code,
      name: d.name || offer?.name || '',
      discountPercentage: Number(d.discountPercentage ?? offer?.discountPercentage) || null,
      maxDiscountAmount: Number(d.maxDiscountAmount ?? offer?.maxDiscountAmount) || null,
    });
    setCouponOpen(false);
  };

  // Handle removing the applied coupon
  const handleCouponRemove = () => {
    setCoupon({
      applied: false,
      code: "",
      name: "",
      discountPercentage: null,
      maxDiscountAmount: null,
    });
  };

  // Render the loading or main content based on the cart syncing state
  const renderContent = () => {
    if (cartSyncing) {
      return (
        <div className="min-h-[70vh] bg-brand-bg p-4 sm:p-8 flex justify-center relative">
          <div className="w-full max-w-6xl flex flex-col gap-6">
            <div className="celora-card flex min-h-[320px] flex-col items-center justify-center p-6 text-center">
              <LoaderCircle size={28} className="animate-spin text-primary-600" />
              <h2 className="mt-4 font-serif text-xl font-medium text-brand-text">Preparing your cart...</h2>
              <p className="mt-1 text-xs text-text-muted">Please wait while we sync your items.</p>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="w-full max-w-6xl flex flex-col md:flex-row md:items-start gap-5 md:gap-7">
        {/* Left Section */}
        <div className="flex-1">
          <p className={cartError ? "mb-3 rounded-xl bg-danger-bg border border-danger-border p-3 text-xs font-medium text-danger-text" : "sr-only"} role="status" aria-live="polite">
            {cartError ? String(cartError) : loading ? "Updating your cart" : ""}
          </p>
          <button
            type="button"
            onClick={() => navigate("/new-products")}
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-primary-600 transition-colors"
          >
            <ArrowLeft size={14} /> Continue shopping
          </button>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-brand-text">Shopping Bag</h1>
          <p className="mb-5 mt-1 text-xs sm:text-sm text-text-muted sm:mb-6">
            {totalItems > 0 ? `${totalItems} ${totalItems === 1 ? "item" : "items"} in your bag` : "Your selected products will appear here"}
          </p>

          {cartItems.length === 0 ? (
            <div className="celora-card flex min-h-[360px] flex-col items-center justify-center px-6 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-primary-50 border border-primary-100 text-primary-600">
                <ShoppingBag size={28} strokeWidth={1.6} />
              </span>
              <h2 className="mt-5 font-serif text-2xl font-medium text-brand-text">Your bag is empty</h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">Explore makeup, skincare and more, and add your favourites to the bag.</p>
              <button
                className="mt-6 celora-btn-primary px-7 text-xs uppercase tracking-wider"
                onClick={() => navigate("/new-products")}
              >
                Explore Products
              </button>
            </div>

          ) : (
            cartItems.map((item) => (
              <div
                key={item.id + item.size + item.color}
                className="group relative mb-3 flex flex-col celora-card celora-card-interactive p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4"
              >
                <button
                  aria-label={`Remove ${item.name} from cart`}
                  className="absolute right-2.5 top-2.5 z-10 grid h-8 w-8 place-items-center rounded-full bg-surface-muted text-text-muted transition hover:bg-danger-bg hover:text-danger-text md:hidden"
                  onClick={() => handleRemoveItem(item.id, item.size, item.color)}
                >
                  <X size={15} />
                </button>

                <div className="mb-3.5 flex min-w-0 items-center gap-3.5 sm:mb-0 sm:gap-4 pr-7 sm:pr-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    width="104"
                    height="104"
                    loading="lazy"
                    decoding="async"
                    className="h-22 w-22 cursor-pointer rounded-xl border border-border bg-[#FAF7F9] object-contain p-1.5 transition group-hover:scale-[1.02] sm:h-26 sm:w-26 shrink-0"
                    onClick={() => navigate(productPath(item))}
                  />
                  <div className="min-w-0">
                    <h2
                      className="font-sans line-clamp-2 cursor-pointer text-sm font-medium text-brand-text hover:text-primary-600 transition-colors sm:text-[15px]"
                      onClick={() => navigate(productPath(item))}
                    >
                      {item.name}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {typeof item.size === "string" && item.size && <span className="rounded-md bg-surface-muted px-2 py-0.5 text-[11px] text-text-secondary">Size: {item.size}</span>}
                      {typeof item.color === "string" && item.color && !/^(default|standard)$/i.test(item.color) && <span className="rounded-md bg-surface-muted px-2 py-0.5 text-[11px] text-text-secondary">Shade: {item.color}</span>}
                    </div>
                    <p className="mt-2 font-semibold text-sm text-primary-700 tabular-nums">
                      {formatINR(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-border/70 pt-3 sm:justify-end sm:border-0 sm:pt-0">
                  <div className="flex h-9 items-center overflow-hidden rounded-lg border border-border-strong bg-surface">
                    <button
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="grid h-full w-8 place-items-center text-text-secondary transition hover:bg-surface-muted hover:text-primary-600 disabled:opacity-40"
                      onClick={() => handleDecrement(item.id, item.size, item.color)}
                      disabled={loading}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="grid h-full min-w-8 place-items-center border-x border-border px-2 text-xs font-semibold tabular-nums text-brand-text">{item.quantity}</span>
                    <button
                      aria-label={`Increase quantity of ${item.name}`}
                      className="grid h-full w-8 place-items-center text-text-secondary transition hover:bg-surface-muted hover:text-primary-600 disabled:opacity-40"
                      onClick={() => handleIncrement(item.id, item.size, item.color)}
                      disabled={loading}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <p className="font-semibold text-sm sm:text-base text-brand-text tabular-nums min-w-[68px] text-right">
                    {formatINR(item.price * item.quantity)}
                  </p>
                  <button
                    aria-label={`Remove ${item.name} from cart`}
                    className="hidden h-8 w-8 place-items-center rounded-full text-text-muted transition hover:bg-danger-bg hover:text-danger-text md:grid"
                    onClick={() => handleRemoveItem(item.id, item.size, item.color)}
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Section */}
        <div className="w-full md:sticky md:top-32 md:w-[360px] md:shrink-0">
          <GrowthSlot name="cart.beforeSummary" cartItems={cartItems} totalAmount={totalAmount} />
          <div className="flex flex-col overflow-hidden celora-card p-5 sm:p-6">
            <h2 className="font-serif text-2xl font-medium text-brand-text">
              Order Summary
            </h2>
            <p className="mb-5 mt-0.5 text-xs text-text-muted">Review your order before checkout</p>

            {/* Applied Coupon Display */}
            {coupon.applied && (
              <div className="mb-4 rounded-xl border border-success-border bg-success-bg p-3.5">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-success-text">Coupon applied</p>
                    <p className="text-sm font-semibold text-brand-text">{coupon.code}</p>
                    {coupon.name && coupon.name !== coupon.code && (
                      <p className="text-xs text-text-secondary mt-0.5">{coupon.name}</p>
                    )}
                  </div>
                  <button
                    onClick={handleCouponRemove}
                    className="text-danger-text hover:underline font-medium text-xs"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}

            {/* Apply Coupon Button */}
            {offersEnabled && !coupon.applied && (
              <button
                className="mb-5 flex w-full items-center justify-between rounded-xl border border-dashed border-secondary-400 bg-secondary-50/60 p-3 text-sm font-medium text-brand-text transition hover:border-secondary-600 hover:bg-secondary-50"
                onClick={() => setCouponOpen(true)}
              >
                <span className="inline-flex items-center gap-2"><Tag size={16} className="text-primary-600" /> Apply Coupon</span>
                <span className="text-xs font-semibold text-primary-600">View offers</span>
              </button>
            )}

            <div className="mb-5 space-y-2.5 text-sm text-text-secondary">
              <div className="flex justify-between">
                <p>Item Total</p>
                <p className="tabular-nums font-medium text-brand-text">{formatINR(totalAmount)}</p>
              </div>

              {coupon.applied && (
                <div className="flex justify-between text-success-text font-medium">
                  <p>Discount</p>
                  <p className="tabular-nums">
                    -{formatINR(calculateDiscount())}
                  </p>
                </div>
              )}

              <div className="flex justify-between">
                <p>Delivery Fee</p>
                <p className="text-xs text-text-muted">Calculated at checkout</p>
              </div>
            </div>
            <div className="mb-5 border-t border-dashed border-border-strong pt-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-brand-text">Total Amount</p>
                  <p className="text-[11px] text-text-muted mt-0.5">Final price, discount and delivery confirmed at checkout.</p>
                </div>
                <p className="text-xl font-semibold text-primary-700 tabular-nums shrink-0">{formatINR(finalAmount)}</p>
              </div>
            </div>
            <button
              onClick={() => {
                if (!user) {
                  navigate("/signin?redirect=/cart", {
                    state: { from: "/cart" },
                  });
                } else {
                  navigate("/checkout", {
                    state: {
                      appliedCoupon: coupon.applied ? coupon : null,
                    },
                  });
                }
              }}
              disabled={cartItems.length === 0 || loading}
              className="w-full celora-btn-primary py-3.5 text-xs uppercase tracking-wider"
            >
              <ShieldCheck size={17} /> Proceed to Checkout
            </button>

            <button
              className="mt-3 flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-text-muted transition hover:text-danger-text disabled:opacity-40"
              onClick={handleClearCart}
              disabled={loading}
            >
              <Trash2 size={14} /> Clear Bag
            </button>

            <div className="mt-4 grid grid-cols-2 border-t border-border pt-4">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-text-secondary"><ShieldCheck size={14} className="text-success-text" /> Secure Payment</span>
              <span className="flex items-center justify-end gap-1.5 text-[11px] font-medium text-text-secondary"><Truck size={15} className="text-primary-600" /> Reliable Delivery</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex min-h-screen justify-center bg-brand-bg px-3 pb-28 pt-5 sm:px-6 sm:py-8 md:pb-12">
      {renderContent()}
      {offersEnabled && <ApplyCouponPanel
        isOpen={couponOpen}
        onClose={() => setCouponOpen(false)}
        onApply={handleCouponApply}
        appliedCoupon={coupon.applied ? coupon.code : null}
        totalAmount={totalAmount}
      />}
    </div>
  );
}
