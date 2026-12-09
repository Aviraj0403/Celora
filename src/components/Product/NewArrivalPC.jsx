import React from "react";
import ProductCardShell from "./ProductCardShell";

export default function NewArrivalPC({ product, onProductClick }) {
  return (
    <ProductCardShell
      product={product}
      onProductClick={onProductClick}
      badgeLabel="New"
      badgeTone="rose"
      showOutOfStockOverlay={false}
    />
  );
}
