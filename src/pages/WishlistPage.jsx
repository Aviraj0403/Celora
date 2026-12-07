import React, { useState, useEffect } from 'react';
import { productPath } from "../utils/productPath";
import { getWishlist } from '../services/walletWishlistApi';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useCartActions } from '../hooks/useCartActions';
import toast from 'react-hot-toast';
import { getLocalWishlist, toggleWishlistHelper } from '../utils/wishlistHelper';

export default function WishlistPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToCart } = useCartActions();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlistData = async () => {
    try {
      setLoading(true);
      let apiItems = [];
      if (user) {
        try {
          const res = await getWishlist();
          if (res?.success && Array.isArray(res.data?.products)) {
            apiItems = res.data.products;
          }
        } catch (e) {
          console.warn("API Wishlist fetch failed:", e);
        }
      }
      
      const localItems = getLocalWishlist();
      
      // Merge and deduplicate by _id
      const itemMap = new Map();
      [...localItems, ...apiItems].forEach((item) => {
        if (item && typeof item === 'object' && item._id) {
          itemMap.set(item._id, item);
        }
      });

      setWishlist(Array.from(itemMap.values()));
    } catch (err) {
      console.error("Error fetching wishlist:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlistData();

    const handleSync = () => {
      fetchWishlistData();
    };

    window.addEventListener('wishlistUpdated', handleSync);
    return () => window.removeEventListener('wishlistUpdated', handleSync);
  }, [user]);

  const handleRemove = async (product) => {
    try {
      await toggleWishlistHelper(product, !!user);
      fetchWishlistData();
    } catch (err) {
      console.error("Error removing wishlist item:", err);
    }
  };

  const handleAddToCart = async (product) => {
    const variant = product.variants;
    const shade = Array.isArray(variant?.color) ? variant.color[0] : variant?.color;
    // useCartActions also works for guests, who keep the bag on this device
    const result = await addToCart(product, variant?.size || "default", shade || "default", 1);
    if (result.success) toast.success("Added to your bag");
    else toast.error("Could not add that to your bag");
  };

  if (loading) {
    return (
      <div className="shell section min-h-[60vh]" aria-busy="true">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[1, 2, 3, 4].map((i) => <div key={i} className="aspect-[4/5] animate-pulse bg-primary-50" />)}</div>
      </div>
    );
  }

  return (
    <div className="shell min-h-[60vh] pb-14 pt-6 md:pt-12">
      <h1 className="title">Wishlist</h1>
      {wishlist.length === 0 ? (
        <>
          <p className="lede mt-2">Nothing saved yet. Tap the heart on any product to keep it here.</p>
          <Link to="/new-products" className="btn btn-solid mt-6">See what is new</Link>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm text-brand-text/55">{wishlist.length} {wishlist.length === 1 ? "item" : "items"}</p>
          <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6">
            {wishlist.map((item) => {
              if (!item || typeof item !== "object") return null;
              const price = item.variants?.price || item.price || 0;
              const mrp = item.variants?.realPrice || item.mrp;
              const name = item.name || item.title;
              return (
                <li key={item._id} className="flex min-w-0 flex-col">
                  <button type="button" onClick={() => navigate(productPath(item))} className="block aspect-[4/5] cursor-pointer overflow-hidden bg-primary-50" aria-label={`View ${name}`}>
                    <img src={item.pimage || item.image?.[0] || item.thumbnail} alt={name} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                  </button>
                  <p className="mt-3 line-clamp-2 text-sm">{name}</p>
                  <p className="mt-1 flex items-baseline gap-2">
                    <span className="text-[15px] font-semibold">₹{price}</span>
                    {mrp > price && <span className="text-xs text-brand-text/50 line-through">₹{mrp}</span>}
                  </p>
                  <button type="button" onClick={() => handleAddToCart(item)} className="btn btn-line mt-3 min-h-11 px-2">Add to bag</button>
                  <button type="button" onClick={() => handleRemove(item)} className="min-h-11 cursor-pointer text-sm text-brand-text/60 underline underline-offset-4">Remove</button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
