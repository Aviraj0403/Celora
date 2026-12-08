import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useCartActions } from "./useCartActions";
import { useAuth } from "../context/AuthContext";
import { toggleWishlistHelper, isProductInWishlist } from "../utils/wishlistHelper";
import { isOutOfStock } from "../utils/stock";
import { productIdentifier, productPath } from "../utils/productPath";
import {
  sameCartLine,
  getActiveVariant,
  getVariantSize,
  getVariantColor,
  getProductImage,
} from "../utils/cartVariant";
import { toast } from "../utils/toast";

export function useProductCardState(product, onProductClick) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCartActions();

  const [isHovered, setIsHovered] = useState(false);
  const [wished, setWished] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const popupTimerRef = useRef(null);

  const activeVariant = useMemo(() => getActiveVariant(product), [product]);
  const soldOut = isOutOfStock(product, activeVariant);
  const size = getVariantSize(activeVariant);
  const color = getVariantColor(activeVariant);
  const productImage = useMemo(() => getProductImage(product), [product]);

  const cartLine = useMemo(
    () => cartItems.find((item) => sameCartLine(item, product?._id, size, color)),
    [cartItems, product?._id, size, color]
  );
  const quantity = cartLine?.quantity || 0;
  const lineSize = cartLine?.size || size;
  const lineColor = cartLine?.color || color;

  useEffect(() => {
    const syncWishlist = () => {
      setWished(product?._id ? isProductInWishlist(product._id) : false);
    };
    syncWishlist();
    window.addEventListener("wishlistUpdated", syncWishlist);
    return () => window.removeEventListener("wishlistUpdated", syncWishlist);
  }, [product?._id]);

  useEffect(() => {
    return () => {
      if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
    };
  }, []);

  const handleProductClick = () => {
    const identifier = productIdentifier(product);
    if (onProductClick) onProductClick(identifier);
    else navigate(productPath(product));
  };

  const handleToggleWishlist = async (e) => {
    if (e) e.stopPropagation();
    if (!product?._id) return;
    const isAdded = await toggleWishlistHelper(product, !!user);
    setWished(isAdded);
  };

  const handleAddToCart = async (e) => {
    if (e) e.stopPropagation();
    if (soldOut) return;
    const normalizedProduct = {
      ...product,
      pimage: productImage,
      variants: activeVariant || product?.variants,
    };
    const result = await addToCart(normalizedProduct, size, color, 1);
    if (result?.success) {
      if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
      setShowPopup(true);
      popupTimerRef.current = setTimeout(() => setShowPopup(false), 5000);
    } else if (result?.error) {
      toast.error(result.error);
    }
  };

  const handleDecrement = async (e) => {
    if (e) e.stopPropagation();
    if (quantity <= 1) {
      const res = await removeFromCart(product._id, lineSize, lineColor);
      if (res?.success === false && res?.error) toast.error(res.error);
    } else {
      const res = await updateQuantity(product._id, lineSize, lineColor, quantity - 1);
      if (res?.success === false && res?.error) toast.error(res.error);
    }
  };

  const handleIncrement = async (e) => {
    if (e) e.stopPropagation();
    const res = await updateQuantity(product._id, lineSize, lineColor, quantity + 1);
    if (res?.success === false && res?.error) toast.error(res.error);
  };

  const closePopup = () => {
    if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
    setShowPopup(false);
  };

  const viewBag = () => {
    closePopup();
    navigate("/cart");
  };

  return {
    activeVariant,
    soldOut,
    productImage,
    quantity,
    wished,
    isHovered,
    setIsHovered,
    showPopup,
    closePopup,
    viewBag,
    handleProductClick,
    handleToggleWishlist,
    handleAddToCart,
    handleDecrement,
    handleIncrement,
  };
}
