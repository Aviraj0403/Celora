import React from "react";
import { ShoppingBag, Star, Heart, Minus, Plus } from "lucide-react";
import useCombosEnabled from "../../hooks/useCombosEnabled";
import { useProductCardState } from "../../hooks/useProductCardState";
import { isNoShade } from "../../utils/cartVariant";
import AddedToBagModal from "./AddedToBagModal";

export default function ProductCardShell({
  product,
  onProductClick,
  badgeLabel,
  badgeTone = "plum",
  showOutOfStockOverlay = true,
  popupSubtitle,
}) {
  const combosOn = useCombosEnabled();
  const {
    activeVariant,
    soldOut,
    productImage,
    quantity,
    wished,
    showPopup,
    closePopup,
    viewBag,
    handleProductClick,
    handleToggleWishlist,
    handleAddToCart,
    handleDecrement,
    handleIncrement,
  } = useProductCardState(product, onProductClick);

  const price = Number(activeVariant?.price ?? product?.price ?? 0);
  const realPrice = Number(activeVariant?.realPrice ?? 0);
  const computedDiscount =
    product?.discount > 0
      ? product.discount
      : realPrice > price && price > 0
      ? Math.round(((realPrice - price) / realPrice) * 100)
      : 0;

  const sizeLabel =
    activeVariant?.size && !isNoShade(activeVariant.size) ? activeVariant.size : null;
  const shadeCount = Array.isArray(activeVariant?.color)
    ? activeVariant.color.filter((c) => !isNoShade(c)).length
    : 0;

  const badgeStyles = {
    rose: "bg-primary-600 text-white",
    gold: "bg-secondary-600 text-white",
    plum: "bg-surface-plum text-white",
  }[badgeTone] || "bg-surface-plum text-white";

  return (
    <article className="group relative celora-card celora-card-interactive flex h-full flex-col overflow-hidden hover:-translate-y-0.5">
      {/* Studio Image Stage (3:4 ratio) */}
      <div
        className="relative aspect-[3/4] cursor-pointer overflow-hidden bg-brand-bg"
        onClick={handleProductClick}
      >
        <img src={productImage} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-30 blur-2xl" loading="lazy" decoding="async" />
        <img
          src={productImage}
          alt={product.name}
          loading="lazy"
          decoding="async"
          width="400"
          height="420"
          className="relative h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.04]"
        />

        {/* Top-Left Editorial Badges */}
        <div className="absolute left-2.5 top-2.5 z-10 flex flex-wrap items-center gap-1">
          {badgeLabel && (
            <span
              className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider shadow-xs ${badgeStyles}`}
            >
              {badgeLabel}
            </span>
          )}
          {combosOn && product?.isCombo && badgeLabel !== "Combo" && (
            <span className="rounded-full bg-surface-plum px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-white">
              Combo
            </span>
          )}
        </div>

        {/* Out of Stock Overlay */}
        {showOutOfStockOverlay && soldOut && (
          <div className="absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 bg-surface-plum/85 py-1.5 text-center text-[10px] font-bold uppercase tracking-widest text-white">
            Out of Stock
          </div>
        )}

        {/* Rating Pill (Bottom-Left) */}
        {product.reviewCount > 0 && product.rating > 0 && (
          <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1 rounded-full border border-border bg-surface/95 px-2 py-0.5 shadow-xs backdrop-blur-sm">
            <Star size={11} className="fill-secondary-500 text-secondary-500" />
            <span className="text-[11px] font-bold leading-none text-brand-text">
              {Number(product.rating).toFixed(1)}
            </span>
          </div>
        )}

        {/* Shade Count Pill (Bottom-Right) */}
        {shadeCount > 1 && (
          <span className="absolute bottom-2.5 right-2.5 z-10 rounded-full border border-border bg-surface/95 px-2 py-0.5 text-[10px] font-semibold text-text-secondary shadow-xs backdrop-blur-sm">
            {shadeCount} Shades
          </span>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          className={`absolute right-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-sm transition-colors ${
            wished
              ? "border-primary-200 bg-primary-50 text-primary-600"
              : "border-border bg-surface/90 text-text-muted hover:border-primary-200 hover:text-primary-600"
          }`}
          title={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
        >
          <Heart
            size={14}
            className={wished ? "fill-primary-600 text-primary-600" : ""}
            strokeWidth={1.9}
          />
        </button>
      </div>

      {/* Product Info + CTA */}
      <div
        className="flex flex-1 cursor-pointer flex-col p-3 sm:p-3.5"
        onClick={handleProductClick}
      >
        {(product?.brand || sizeLabel) && (
          <p className="mb-1 truncate text-[10.5px] font-semibold uppercase tracking-wider text-text-muted">
            {[product?.brand, sizeLabel].filter(Boolean).join(" · ")}
          </p>
        )}

        <h3 className="font-sans text-[13px] sm:text-[13.5px] font-semibold leading-[1.35] text-brand-text line-clamp-2 min-h-[35px] transition-colors group-hover:text-primary-600">
          {product.name}
        </h3>

        {/* Nykaa-Style Price Row */}
        <div className="mt-2.5 flex flex-wrap items-baseline gap-1.5">
          <span className="text-[15px] sm:text-base font-bold leading-none text-brand-text tabular-nums">
            ₹{price.toLocaleString("en-IN")}
          </span>
          {realPrice > price && (
            <span className="text-[11px] sm:text-xs leading-none text-text-muted line-through tabular-nums">
              ₹{realPrice.toLocaleString("en-IN")}
            </span>
          )}
          {computedDiscount > 0 && (
            <span className="text-[11px] font-bold leading-none text-success-text">
              {computedDiscount}% Off
            </span>
          )}
        </div>

        {/* Full-Width Bottom Action */}
        <div className="mt-auto pt-3">
          {quantity > 0 ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex h-11 w-full items-center justify-between rounded-xl border border-primary-300 bg-primary-50 px-1.5"
            >
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={handleDecrement}
                className="flex h-full w-9 items-center justify-center rounded-lg text-primary-700 transition-colors hover:bg-primary-100"
              >
                <Minus size={14} strokeWidth={2.4} />
              </button>
              <span className="text-xs font-bold tabular-nums text-primary-800">
                {quantity} in Bag
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={handleIncrement}
                className="flex h-full w-9 items-center justify-center rounded-lg text-primary-700 transition-colors hover:bg-primary-100"
              >
                <Plus size={14} strokeWidth={2.4} />
              </button>
            </div>
          ) : soldOut ? (
            <div className="flex h-11 w-full items-center justify-center rounded-xl bg-surface-muted text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              Out of Stock
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              title="Add to Bag"
              aria-label="Add to Bag"
              className="flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-primary-200 bg-primary-50/75 text-xs font-bold text-primary-700 transition-all hover:border-primary-600 hover:bg-primary-600 hover:text-white active:scale-[0.98]"
            >
              <ShoppingBag size={14} strokeWidth={2.1} />
              <span>Add to Bag</span>
            </button>
          )}
        </div>
      </div>

      {/* Added to Bag Modal */}
      <AddedToBagModal
        open={showPopup}
        productName={product?.name}
        subtitle={popupSubtitle}
        onViewBag={viewBag}
        onClose={closePopup}
      />
    </article>
  );
}
