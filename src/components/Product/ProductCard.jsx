import React, { useState, useEffect } from "react";
import { FaStar, FaHeart, FaRegHeart } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useCartActions } from "../../hooks/useCartActions";
import useCombosEnabled from "../../hooks/useCombosEnabled";
import { useAuth } from "../../context/AuthContext";
import { toggleWishlistHelper, isProductInWishlist } from "../../utils/wishlistHelper";
import { isOutOfStock } from "../../utils/stock";
import { productIdentifier, productPath } from "../../utils/productPath";

export default function ProductCard({ product, onProductClick, badge }) {
  const navigate = useNavigate();
  const combosOn = useCombosEnabled();
  const { user } = useAuth();
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCartActions();
  const [wished, setWished] = useState(false);

  const variant = product?.variants;
  const soldOut = isOutOfStock(product, variant);
  const size = variant?.size || "default";
  const color = Array.isArray(variant?.color) ? variant.color[0] || "default" : variant?.color || "default";
  const quantity = cartItems.find((i) => i.id === product._id && i.size === size && i.color === color)?.quantity || 0;
  const discount = product?.discount || 0;
  const label = combosOn && product?.isCombo ? "Combo" : discount > 0 ? `${discount}% off` : badge;

  useEffect(() => {
    const sync = () => product?._id && setWished(isProductInWishlist(product._id));
    sync();
    window.addEventListener("wishlistUpdated", sync);
    return () => window.removeEventListener("wishlistUpdated", sync);
  }, [product?._id]);

  const openProduct = () => {
    if (onProductClick) onProductClick(productIdentifier(product));
    else navigate(productPath(product));
  };

  const addToBag = async () => {
    const result = await addToCart(product, size, color, 1);
    if (result.success) toast.success("Added to your bag");
  };

  return (
    <article className="group flex h-full min-w-0 flex-col">
      <div className="relative">
        <button type="button" onClick={openProduct} aria-label={`View ${product.name}`} className="block aspect-[4/5] w-full cursor-pointer overflow-hidden bg-primary-50">
          <img
            src={product.pimage || product.image?.[0] || product.thumbnail}
            alt={product.name}
            loading="lazy"
            decoding="async"
            width="400"
            height="500"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        </button>

        {label && !soldOut && (
          <span className="pointer-events-none absolute left-2 top-2 bg-brand-bg px-2 py-1 text-[11px] font-medium uppercase tracking-[0.08em]">{label}</span>
        )}
        {soldOut && (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-brand-bg/95 py-2 text-center text-xs font-medium">Sold out</span>
        )}

        <button
          type="button"
          onClick={async () => setWished(await toggleWishlistHelper(product, !!user))}
          className="absolute right-0 top-0 grid size-11 cursor-pointer place-items-center"
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
        >
          <span className="grid size-8 place-items-center rounded-full bg-white/90">
            {wished ? <FaHeart className="text-sm text-primary-600" /> : <FaRegHeart className="text-sm text-brand-text/70" />}
          </span>
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <h3 className="font-sans text-sm font-normal leading-snug">
          <button type="button" onClick={openProduct} className="line-clamp-2 cursor-pointer text-left hover:underline hover:underline-offset-4">{product.name}</button>
        </h3>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
          <span className="text-[15px] font-semibold">₹{variant?.price}</span>
          {variant?.realPrice > variant?.price && <span className="text-xs text-brand-text/50 line-through">₹{variant.realPrice}</span>}
          {/* Only real ratings: nothing is shown until customers have reviewed the product */}
          {product.reviewCount > 0 && product.rating > 0 && (
            <span className="ml-auto flex items-center gap-1 text-xs"><FaStar size={10} className="text-secondary-600" />{product.rating}</span>
          )}
        </p>

        <div className="mt-auto pt-3">
          {quantity > 0 ? (
            <div className="flex h-11 items-center justify-between border border-accent/40">
              <button type="button" aria-label="Decrease quantity" className="h-full w-11 cursor-pointer text-lg" onClick={() => (quantity <= 1 ? removeFromCart(product._id, size, color) : updateQuantity(product._id, size, color, quantity - 1))}>−</button>
              <span className="text-sm font-medium tabular-nums">{quantity}</span>
              <button type="button" aria-label="Increase quantity" className="h-full w-11 cursor-pointer text-lg" onClick={() => updateQuantity(product._id, size, color, quantity + 1)}>+</button>
            </div>
          ) : (
            <button type="button" onClick={addToBag} disabled={soldOut} className="btn btn-line min-h-11 w-full px-2 disabled:cursor-not-allowed disabled:opacity-40">
              {soldOut ? "Sold out" : "Add to bag"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
