import React from "react";
import ProductCardShell from "./ProductCardShell";

export default function ProductCard({ product, onProductClick }) {
  const badgeLabel = product?.isBestSeller
    ? "Bestseller"
    : product?.isCombo
    ? "Combo"
    : null;
  const badgeTone = product?.isBestSeller ? "gold" : "plum";

  return (
    <ProductCardShell
      product={product}
      onProductClick={onProductClick}
      badgeLabel={badgeLabel}
      badgeTone={badgeTone}
      showOutOfStockOverlay
      popupSubtitle={`"${product?.name}" is now in your bag.`}
    />
  );
}
