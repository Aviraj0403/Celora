import React, { useState, useEffect, useCallback, useRef } from 'react';
import { productPath } from "../utils/productPath";
import { Heart, Trash2, ShoppingBag, ArrowRight, RefreshCw } from 'lucide-react';
import { getWishlist } from '../services/walletWishlistApi';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useCartActions } from '../hooks/useCartActions';
import { toast } from '../utils/toast';
import { getActiveVariant, getProductImage, getVariantColor, getVariantSize } from '../utils/cartVariant';
import { getLocalWishlist, normalizeWishlistProduct, removeFromWishlistHelper, setLocalWishlist } from '../utils/wishlistHelper';

export default function WishlistPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToCart } = useCartActions();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const serverIdsRef = useRef(new Set());

  const fetchWishlistData = useCallback(async (showSpinner = false) => {
    try {
      if (showSpinner) setLoading(true);
      let apiItems = [];
      const nextServerIds = new Set();

      if (user) {
        try {
          const res = await getWishlist();
          if (res?.success && Array.isArray(res.data?.products)) {
            apiItems = res.data.products;
            apiItems.forEach((p) => {
              if (p?._id) nextServerIds.add(String(p._id));
            });
          }
        } catch (e) {
          console.warn("API Wishlist fetch failed:", e);
        }
      }
      serverIdsRef.current = nextServerIds;

      const localItems = getLocalWishlist();

      // Merge and deduplicate by _id (preferring fresh server data when available)
      const itemMap = new Map();
      [...localItems, ...apiItems].forEach((raw) => {
        const item = normalizeWishlistProduct(raw);
        if (item?._id) {
          itemMap.set(item._id, item);
        }
      });

      const merged = Array.from(itemMap.values());
      setWishlist(merged);
      if (user && apiItems.length > 0 && localItems.length === 0) {
        setLocalWishlist(merged);
      }
    } catch (err) {
      console.error("Error fetching wishlist:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlistData(true);

    const handleSync = () => {
      const localItems = getLocalWishlist()
        .map(normalizeWishlistProduct)
        .filter(Boolean);
      setWishlist(localItems);
    };

    window.addEventListener('wishlistUpdated', handleSync);
    return () => window.removeEventListener('wishlistUpdated', handleSync);
  }, [fetchWishlistData]);

  const handleRemove = async (product) => {
    try {
      const onServer = serverIdsRef.current.has(String(product?._id));
      await removeFromWishlistHelper(product, !!user, onServer);
      serverIdsRef.current.delete(String(product?._id));
      setWishlist((prev) => prev.filter((item) => String(item._id) !== String(product._id)));
    } catch (err) {
      console.error("Error removing wishlist item:", err);
    }
  };

  const handleAddToCart = async (product) => {
    const activeVariant = getActiveVariant(product);
    const size = getVariantSize(activeVariant);
    const color = getVariantColor(activeVariant);
    const normalizedProduct = {
      ...product,
      pimage: getProductImage(product),
      variants: activeVariant,
    };
    const res = await addToCart(normalizedProduct, size, color, 1);
    if (res?.success) {
      toast.success(`${product.name || "Item"} added to bag`);
    } else {
      toast.error(res?.error || "Could not add item to bag");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[65vh] py-12 flex justify-center items-center bg-brand-bg">
        <div className="flex items-center gap-2.5 text-primary-700 text-sm font-medium">
          <RefreshCw className="animate-spin text-primary-600" size={18} />
          Loading Wishlist...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] py-6 sm:py-10 pb-24 md:pb-14 bg-brand-bg">
      <div className="celora-container">
        
        {/* Header */}
        <div className="flex justify-between items-end gap-3 mb-6 md:mb-8 border-b pb-4 border-border">
          <div>
            <p className="celora-eyebrow mb-1">Saved Collection</p>
            <h1 className="text-2xl sm:text-3xl font-serif font-medium text-brand-text flex items-center gap-2.5">
              <Heart className="text-primary-600 fill-primary-600" size={22} /> My Wishlist
            </h1>
            <p className="text-text-secondary text-sm mt-1">Your saved shades and favourites, ready when you are.</p>
          </div>
          <span className="shrink-0 whitespace-nowrap text-xs font-medium text-text-muted bg-surface border border-border px-3 py-1 rounded-full">
            {wishlist.length} saved
          </span>
        </div>

        {wishlist.length === 0 ? (
          <div className="celora-card px-5 py-12 sm:p-14 text-center max-w-lg mx-auto">
            <div className="w-14 h-14 bg-primary-50 border border-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart size={24} strokeWidth={1.6} />
            </div>
            <h2 className="text-2xl font-serif font-medium text-brand-text">Your Wishlist is Empty</h2>
            <p className="text-text-secondary text-sm max-w-md mx-auto mt-2 mb-6">Explore makeup, skincare, haircare and fragrance, and save what you love for later.</p>
            <Link
              to="/"
              className="celora-btn-primary px-6 text-xs uppercase tracking-wider"
            >
              Explore Celora <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {wishlist.map((item) => {
              if (!item || typeof item !== 'object') return null;
              const variant = getActiveVariant(item);
              const price = variant?.price || item.wholesalePrice || item.price || 0;
              const realPrice = variant?.realPrice || item.mrp;
              const imageUrl = getProductImage(item);

              return (
                <div key={item._id} className="celora-card celora-card-interactive overflow-hidden flex flex-col justify-between group">
                  <div>
                    <div className="relative aspect-[4/4.2] bg-[#FAF7F9] p-3 sm:p-4 flex items-center justify-center cursor-pointer" onClick={() => navigate(productPath(item))}>
                      <img
                        src={imageUrl}
                        alt={item.name}
                        className="max-h-full object-contain group-hover:scale-105 transition duration-300"
                        loading="lazy"
                        decoding="async"
                      />
                      <button
                        onClick={(e) => { e.stopPropagation(); handleRemove(item); }}
                        aria-label="Remove from wishlist"
                        className="absolute top-2.5 right-2.5 p-2 bg-surface/95 text-text-muted hover:text-danger-text rounded-full border border-border transition-colors shadow-xs"
                        title="Remove from wishlist"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="p-3.5 sm:p-4">
                      <h3 className="font-sans font-semibold text-brand-text text-sm line-clamp-2 mb-2 cursor-pointer hover:text-primary-600 transition-colors" onClick={() => navigate(productPath(item))}>{item.name || item.title}</h3>
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-base sm:text-lg font-bold text-brand-text tabular-nums">₹{Number(price).toLocaleString("en-IN")}</span>
                        {realPrice > price && (
                          <>
                            <span className="text-xs text-text-muted line-through tabular-nums">₹{Number(realPrice).toLocaleString("en-IN")}</span>
                            <span className="text-[11px] font-bold text-success-text">{Math.round(((realPrice - price) / realPrice) * 100)}% Off</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 pt-0 sm:p-4 sm:pt-0">
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="w-full celora-btn-primary py-2.5 text-xs uppercase tracking-wider"
                    >
                      <ShoppingBag size={14} /> Add to Bag
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}

