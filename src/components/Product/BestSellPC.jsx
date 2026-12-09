import React from "react";
import ProductCardShell from "./ProductCardShell";

export default function BestSellPC({ product, onProductClick }) {
  return (
    <ProductCardShell
      product={product}
      onProductClick={onProductClick}
      badgeLabel={product?.isBestSeller ? "Bestseller" : null}
      badgeTone="gold"
      showOutOfStockOverlay={false}
    />
  );
}
