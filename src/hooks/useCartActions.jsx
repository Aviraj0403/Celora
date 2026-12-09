import { useDispatch, useSelector } from "react-redux";
import { useCallback, useMemo, useState } from "react";
import debounce from "lodash.debounce";

import {
  syncCartOnLogin,
  addToCartThunk,
  updateCartItemThunk,
  removeFromCartThunk,
  clearCartThunk,
} from "../features/cart/cartThunk";

import {
  addItem,
  updateItemQuantity,
  removeItem,
} from "../features/cart/cartSlice";

import { useAuth } from "../context/AuthContext";
import { isOutOfStock } from "../utils/stock";
import { track } from "../marketing/api";
import { getActiveVariant, getProductImage, sameCartLine } from "../utils/cartVariant";

export const useCartActions = () => {
  const dispatch = useDispatch();
  const rawItems = useSelector((state) => state.cart?.items);
  // A stale/malformed persisted cart must never crash the cart page.
  const cartItems = useMemo(
    () => (Array.isArray(rawItems) ? rawItems.filter((i) => i && typeof i === "object") : []),
    [rawItems]
  );
  const { user } = useAuth();
  const isAuthenticated = !!user;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const findCartItem = (productId, size, color) =>
    cartItems.find((item) => sameCartLine(item, productId, size, color));

  const handleAction = async (actionCallback) => {
    setLoading(true);
    setError(null);
    try {
      const result = await actionCallback();
      return result;
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Cart action failed";
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const syncCart = async () => {
    await handleAction(() => dispatch(syncCartOnLogin()).unwrap());
  };

  const addToCart = async (product, size = "default", color = "default", quantity = 1) => {
    const activeVariant = getActiveVariant(product);
    if (isOutOfStock(product, activeVariant)) {
      return { success: false, error: "This item is out of stock." };
    }
    const resolvedSize = size || activeVariant?.size || "default";
    const resolvedColor = Array.isArray(color) ? (color[0] || "default") : (color || "default");
    const existingItem = findCartItem(product._id, resolvedSize, resolvedColor);
    const prevQty = existingItem?.quantity || 0;
    const newQty = prevQty + quantity;
    const unitPrice = Number(activeVariant?.price ?? product?.price ?? 0);
    const image = getProductImage(product);

    const addItemAction = async () => {
      // Optimistically update local cart
      dispatch(
        addItem({
          id: product._id,
          name: product.name,
          image,
          size: existingItem?.size || resolvedSize,
          color: existingItem?.color || resolvedColor,
          price: unitPrice,
          quantity: newQty,
        })
      );

      // If authenticated, sync delta quantity with backend (backend $inc adds `quantity`, not `newQty`)
      if (isAuthenticated) {
        try {
          await dispatch(
            addToCartThunk({
              productId: product._id,
              size: existingItem?.size || resolvedSize,
              color: existingItem?.color || resolvedColor,
              quantity,
            })
          ).unwrap();
        } catch (err) {
          if (prevQty > 0) {
            dispatch(updateItemQuantity({ id: product._id, size: existingItem?.size || resolvedSize, color: existingItem?.color || resolvedColor, quantity: prevQty }));
          } else {
            dispatch(removeItem({ id: product._id, size: resolvedSize, color: resolvedColor }));
          }
          throw err;
        }
      }

      try {
        track("AddToCart", {
          value: unitPrice * quantity,
          currency: "INR",
          content_ids: [String(product._id)],
          content_type: "product_group",
          content_name: product.name,
          contents: [{ id: String(product._id), quantity, item_price: unitPrice }],
          num_items: quantity,
        });
      } catch { /* marketing must never block the cart */ }

      return { success: true, newQuantity: newQty };
    };

    return handleAction(addItemAction);
  };

  const updateQuantity = async (productId, size, color, quantity) => {
    if (quantity < 1) return;
    const existingItem = findCartItem(productId, size, color);
    const prevQty = existingItem?.quantity;
    const resolvedSize = existingItem?.size || size || "default";
    const resolvedColor = existingItem?.color || color || "default";

    const updateQtyAction = async () => {
      // Optimistically update local cart
      dispatch(updateItemQuantity({ id: productId, size: resolvedSize, color: resolvedColor, quantity }));

      // If authenticated, sync with backend
      if (isAuthenticated) {
        try {
          await dispatch(
            updateCartItemThunk({ productId, size: resolvedSize, color: resolvedColor, quantity })
          ).unwrap();
        } catch (err) {
          if (prevQty != null) {
            dispatch(updateItemQuantity({ id: productId, size: resolvedSize, color: resolvedColor, quantity: prevQty }));
          }
          throw err;
        }
      }

      return { success: true };
    };

    return handleAction(updateQtyAction);
  };

  // 🔧 FIX: Debounced version now includes color
  const updateQuantityDebounced = useCallback(
    debounce(
      (productId, size, color, qty) => updateQuantity(productId, size, color, qty),
      500
    ),
    []
  );

  const removeFromCart = async (productId, size, color) => {
    const existingItem = findCartItem(productId, size, color);
    const resolvedSize = existingItem?.size || size || "default";
    const resolvedColor = existingItem?.color || color || "default";

    const removeItemAction = async () => {
      // Optimistically remove item from local cart
      dispatch(removeItem({ id: productId, size: resolvedSize, color: resolvedColor }));

      // If authenticated, remove from backend
      if (isAuthenticated) {
        try {
          await dispatch(
            removeFromCartThunk({ productId, size: resolvedSize, color: resolvedColor })
          ).unwrap();
        } catch (err) {
          if (existingItem) {
            dispatch(addItem(existingItem));
          }
          throw err;
        }
      }

      return { success: true };
    };

    return handleAction(removeItemAction);
  };

  // ⭐ Clear Cart - FIXED
  const clearCart = async () => {
    const clearAction = async () => {
      // Optimistically clear local cart with color
      cartItems.forEach((item) =>
        dispatch(removeItem({ id: item.id, size: item.size, color: item.color }))
      );

      // If authenticated, clear from backend
      if (isAuthenticated) {
        await dispatch(clearCartThunk()).unwrap();
      }

      return { success: true };
    };

    return handleAction(clearAction);
  };

  // Calculate totals
  const totalAmount = cartItems.reduce(
    (acc, item) => acc + (item.price || 0) * (item.quantity || 0),
    0
  );

  const totalItems = cartItems.reduce(
    (acc, item) => acc + (item.quantity || 0),
    0
  );

  return {
    cartItems,
    syncCart,
    addToCart,
    updateQuantity,
    updateQuantityDebounced,
    removeFromCart,
    clearCart,
    totalAmount,
    totalItems,
    loading,
    error,
  };
};
