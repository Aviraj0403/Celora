import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Star, Heart, CheckCircle2, Minus, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCartActions } from "../../hooks/useCartActions";
import useCombosEnabled from "../../hooks/useCombosEnabled";
import { useAuth } from "../../context/AuthContext";
import { toggleWishlistHelper, isProductInWishlist } from "../../utils/wishlistHelper";
import { isOutOfStock } from "../../utils/stock";
import { productIdentifier, productPath } from "../../utils/productPath";

export default function ProductCard({ product, onProductClick }) {
  const navigate = useNavigate();
  const combosOn = useCombosEnabled();
  const { user } = useAuth();
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCartActions();
  const [isHovered, setIsHovered] = useState(false);
  const [wished, setWished] = useState(false);

  const activeVariant = product?.variants;
  const soldOut = isOutOfStock(product, activeVariant);
  const size = activeVariant?.size || "default";
  const color = Array.isArray(activeVariant?.color) ? activeVariant.color[0] : (activeVariant?.color || "default");
  
  const [quantity, setQuantity] = useState(0);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const item = cartItems.find(
      (i) => i.id === product._id && i.size === size && i.color === color
    );
    setQuantity(item?.quantity || 0);
  }, [cartItems, size, color, product._id]);

  // Sync wishlist status
  useEffect(() => {
    if (product?._id) {
      setWished(isProductInWishlist(product._id));
    }

    const handleSync = () => {
      if (product?._id) {
        setWished(isProductInWishlist(product._id));
      }
    };

    window.addEventListener('wishlistUpdated', handleSync);
    return () => window.removeEventListener('wishlistUpdated', handleSync);
  }, [product?._id]);

  const discount = product?.discount || 0;

  const handleProductClick = () => {
    const identifier = productIdentifier(product);
    if (onProductClick) onProductClick(identifier);
    else navigate(productPath(product));
  };


  const handleToggleWishlist = async (e) => {
    if (e) e.stopPropagation();
    const isAdded = await toggleWishlistHelper(product, !!user);
    setWished(isAdded);
  };

  const handleAddToCart = async (e) => {
    if (e) e.stopPropagation();
    if (soldOut) return;
    const result = await addToCart(product, size, color, 1);
    if (result.success) {
      setShowPopup(true);
      setTimeout(() => setShowPopup(false), 5000);
    }
  };

  return (
    <motion.div
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group relative celora-card celora-card-interactive hover:-translate-y-0.5 h-full flex flex-col overflow-hidden"
    >
      {/* Product Image Area */}
      <div
        className="relative aspect-square overflow-hidden bg-[#FBF6F4] cursor-pointer"
        onClick={handleProductClick}
      >
        <motion.img
          src={product.pimage || product.image?.[0] || product.thumbnail}
          alt={product.name}
          loading="lazy"
          decoding="async"
          width="400"
          height="400"
          animate={{ scale: isHovered ? 1.04 : 1 }}
          transition={{ duration: 0.35 }}
          className="w-full h-full object-contain p-2 sm:p-3"
        />

        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute top-2.5 left-2.5 z-10 bg-primary-600/95 text-white text-[10px] font-semibold tracking-wide px-2 py-0.5 rounded-full shadow-xs">
            {discount}% Off
          </div>
        )}

        {soldOut && (
          <div className="absolute inset-x-0 top-1/2 z-20 -translate-y-1/2 bg-surface-plum/85 py-1.5 text-center text-[10px] font-semibold uppercase tracking-widest text-white">
            Out of stock
          </div>
        )}

        {combosOn && product?.isCombo && (
          <div className="absolute bottom-2.5 right-2.5 z-10 rounded-full bg-surface-plum px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white ring-1 ring-secondary/50">
            Combo
          </div>
        )}

        {/* Rating Badge — shown only when verified reviews exist */}
        {product.reviewCount > 0 && product.rating > 0 && (
          <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1 bg-surface/95 backdrop-blur-sm px-2 py-0.5 rounded-full border border-border/80 shadow-xs">
            <Star size={11} className="fill-secondary-500 text-secondary-500" />
            <span className="text-[11px] font-semibold text-brand-text leading-none">{product.rating}</span>
          </div>
        )}

        {/* Wishlist Icon */}
        <button
          onClick={handleToggleWishlist}
          className={`absolute top-2.5 right-2.5 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full backdrop-blur-sm flex items-center justify-center transition-colors border ${
            wished
              ? "bg-primary-50 text-primary-600 border-primary-200"
              : "bg-surface/90 text-text-muted border-border/80 hover:text-primary-600 hover:border-primary-200"
          }`}
          title={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
        >
          <Heart size={13} className={wished ? "fill-primary-600 text-primary-600" : ""} strokeWidth={1.8} />
        </button>
      </div>

      {/* Product Info Section */}
      <div className="p-2.5 sm:p-3.5 flex flex-col flex-1 cursor-pointer" onClick={handleProductClick}>
        <h3
          className="font-sans text-[13px] sm:text-[13.5px] font-medium text-brand-text line-clamp-2 leading-[1.35] min-h-[36px] group-hover:text-primary-600 transition-colors cursor-pointer"
        >
          {product.name}
        </h3>

        <div className="mt-auto pt-2.5 mt-2 border-t border-border/60 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 flex-wrap min-w-0">
            <span className="text-[15px] sm:text-base font-semibold text-brand-text leading-none tabular-nums">₹{activeVariant?.price}</span>
            {activeVariant?.realPrice > activeVariant?.price && (
              <span className="text-[11px] sm:text-xs text-text-muted line-through leading-none tabular-nums">₹{activeVariant?.realPrice}</span>
            )}
          </div>

          <div className="flex items-center shrink-0">
            {quantity > 0 ? (
              <div className="flex items-center bg-primary-50/70 rounded-full border border-primary-200 h-8 px-1">
                <button
                  aria-label="Decrease quantity"
                  onClick={(e) => { e.stopPropagation(); if(quantity <= 1) removeFromCart(product._id, size, color); else updateQuantity(product._id, size, color, quantity - 1); }}
                  className="w-6 h-full flex items-center justify-center text-primary-700 hover:text-primary-900 transition-colors"
                >
                  <Minus size={12} strokeWidth={2.2} />
                </button>
                <span className="text-xs font-semibold px-1.5 tabular-nums text-brand-text">{quantity}</span>
                <button
                  aria-label="Increase quantity"
                  onClick={(e) => { e.stopPropagation(); updateQuantity(product._id, size, color, quantity + 1); }}
                  className="w-6 h-full flex items-center justify-center text-primary-700 hover:text-primary-900 transition-colors"
                >
                  <Plus size={12} strokeWidth={2.2} />
                </button>
              </div>
            ) : soldOut ? (
              <span className="rounded-full bg-surface-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-text-muted">Sold out</span>
            ) : (
              <button
                onClick={handleAddToCart}
                title="Add to bag"
                aria-label="Add to bag"
                className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border-strong bg-surface px-2.5 sm:px-3 text-xs font-semibold text-primary-700 transition-colors hover:border-primary-600 hover:bg-primary-600 hover:text-white active:scale-95"
              >
                <ShoppingBag size={13} strokeWidth={1.9} />
                <span className="hidden sm:inline">Add</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Added to Bag Modal */}
      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm bg-surface-plum/45"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              className="bg-surface rounded-2xl p-6 sm:p-7 shadow-2xl max-w-sm w-full text-center border border-border"
            >
              <div className="w-14 h-14 rounded-full bg-success-bg text-success-text border border-success-border flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={26} strokeWidth={1.8} />
              </div>
              <h4 className="font-serif text-2xl font-medium text-brand-text mb-1.5 leading-tight">Added to Bag</h4>
              <p className="text-sm text-text-secondary mb-6 px-2 line-clamp-2">"{product.name}" is now in your bag.</p>
              <div className="flex gap-3 w-full">
                <button onClick={() => navigate("/cart")} className="flex-1 celora-btn-primary h-11 text-xs uppercase tracking-wider">View Bag</button>
                <button onClick={() => setShowPopup(false)} className="flex-1 celora-btn-secondary h-11 text-xs uppercase tracking-wider">Continue</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
