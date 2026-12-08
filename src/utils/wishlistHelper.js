import { getWishlist, toggleWishlist as toggleWishlistApi } from "../services/walletWishlistApi";
import { toast } from "react-hot-toast";
import { getActiveVariant, getProductImage } from "./cartVariant";

const WISHLIST_KEY = "local_wishlist_items";

const getId = (item) => {
  if (!item) return "";
  if (typeof item === "string") return item;
  return String(item._id || item.id || "");
};

export const normalizeWishlistProduct = (product) => {
  if (!product || typeof product !== "object") return null;
  const _id = getId(product);
  if (!_id) return null;
  const activeVariant = getActiveVariant(product);
  return {
    ...product,
    _id,
    pimage: getProductImage(product),
    variants: activeVariant || product.variants,
  };
};

// Get all wishlist items from local storage
export const getLocalWishlist = () => {
  try {
    const data = localStorage.getItem(WISHLIST_KEY);
    const parsed = data ? JSON.parse(data) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Error reading local wishlist:", err);
    return [];
  }
};

export const setLocalWishlist = (items) => {
  try {
    const map = new Map();
    (Array.isArray(items) ? items : []).forEach((item) => {
      const normalized = normalizeWishlistProduct(item);
      if (normalized) map.set(normalized._id, normalized);
    });
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(Array.from(map.values())));
    window.dispatchEvent(new Event("wishlistUpdated"));
  } catch (err) {
    console.error("Error saving local wishlist:", err);
  }
};

// Check if a product ID is in local wishlist
export const isProductInWishlist = (productId) => {
  const id = String(productId || "");
  if (!id) return false;
  return getLocalWishlist().some((item) => getId(item) === id);
};

// Toggle product in wishlist (both local storage & API)
export const toggleWishlistHelper = async (product, userLoggedIn = false) => {
  const normalized = normalizeWishlistProduct(product);
  if (!normalized) return false;

  const currentList = getLocalWishlist();
  const existsIndex = currentList.findIndex((item) => getId(item) === normalized._id);
  let isAdded = false;

  if (existsIndex >= 0) {
    currentList.splice(existsIndex, 1);
    toast.success(`Removed ${normalized.name || "Item"} from Wishlist`);
    isAdded = false;
  } else {
    currentList.push(normalized);
    toast.success(`Added ${normalized.name || "Item"} to Wishlist`);
    isAdded = true;
  }

  localStorage.setItem(WISHLIST_KEY, JSON.stringify(currentList));
  window.dispatchEvent(new Event("wishlistUpdated"));

  // Sync with backend if logged in and make local match the action
  if (userLoggedIn) {
    try {
      const res = await toggleWishlistApi(normalized._id);
      if (res?.success && Array.isArray(res.data?.products)) {
        // Keep local storage authoritative with server list when populated
        setLocalWishlist(res.data.products);
        return res.action ? res.action === "added" : isAdded;
      }
    } catch (err) {
      console.warn("Backend wishlist sync failed, kept in local storage:", err);
    }
  }

  return isAdded;
};

// Explicitly remove from wishlist without risk of toggling an untracked server item back on locally
export const removeFromWishlistHelper = async (product, userLoggedIn = false, existsOnServer = true) => {
  const id = getId(product);
  if (!id) return;

  const filtered = getLocalWishlist().filter((item) => getId(item) !== id);
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(filtered));
  window.dispatchEvent(new Event("wishlistUpdated"));
  toast.success(`Removed ${product?.name || "Item"} from Wishlist`);

  if (userLoggedIn && existsOnServer) {
    try {
      const res = await toggleWishlistApi(id);
      if (res?.success && Array.isArray(res.data?.products)) {
        // If another concurrent toggle happened, ensure id stays removed if server reports added
        if (res.action === "added") {
          const retry = await toggleWishlistApi(id);
          if (retry?.success && Array.isArray(retry.data?.products)) {
            setLocalWishlist(retry.data.products);
          }
        } else {
          setLocalWishlist(res.data.products);
        }
      }
    } catch (err) {
      console.warn("Backend wishlist remove failed:", err);
    }
  }
};

// Hydrate local wishlist from server on login/session restore and push guest items once
export const syncWishlistOnLogin = async () => {
  try {
    const localItems = getLocalWishlist();
    const res = await getWishlist();
    if (!res?.success || !Array.isArray(res.data?.products)) return;

    const serverIds = new Set(res.data.products.map((p) => getId(p)).filter(Boolean));
    const guestMissing = localItems.filter((item) => {
      const id = getId(item);
      return /^[a-f0-9]{24}$/i.test(id) && !serverIds.has(id);
    });

    if (guestMissing.length > 0) {
      let latest = res.data.products;
      for (const item of guestMissing) {
        try {
          const toggleRes = await toggleWishlistApi(getId(item));
          if (toggleRes?.success && Array.isArray(toggleRes.data?.products)) {
            latest = toggleRes.data.products;
          }
        } catch {
          // keep remaining items syncing
        }
      }
      setLocalWishlist(latest);
    } else {
      setLocalWishlist(res.data.products);
    }
  } catch (err) {
    console.warn("Wishlist login sync skipped:", err?.message || err);
  }
};
