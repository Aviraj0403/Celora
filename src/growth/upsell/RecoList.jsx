import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Minus } from "lucide-react";
import { useCartActions } from "../../hooks/useCartActions";
import { formatINR } from "../../utils/money";
import { productPath } from "../../utils/productPath";
import {
  sameCartLine,
  getVariantSize,
  getVariantColor,
  getProductImage,
} from "../../utils/cartVariant";
import { toast } from "../../utils/toast";
import {
  fetchRecommendations,
  trackUpsell,
  cardToCartProduct,
  useUpsellConfig,
} from "./api";

/**
 * "Frequently bought together" for a set of product ids.
 * `layout`: "strip" (cart, horizontal cards) | "list" (product page, compact rows).
 */
export default function RecoList({ productIds, source, layout = "strip" }) {
  const cfg = useUpsellConfig();
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCartActions();
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState("");
  const seen = useRef(new Set());
  const key = [...new Set(productIds || [])].sort().join(",");

  useEffect(() => {
    let live = true;
    if (!cfg || !cfg.crossSell?.enabled || !key) {
      setItems([]);
      return undefined;
    }
    fetchRecommendations(key.split(",")).then((p) => {
      if (live) setItems(p.slice(0, cfg.crossSell.maxItems || 4));
    });
    return () => {
      live = false;
    };
  }, [key, cfg]);

  useEffect(() => {
    items.forEach((p) => {
      const k = `${source}:${p._id}`;
      if (!seen.current.has(k)) {
        seen.current.add(k);
        trackUpsell("impression", p._id, source);
      }
    });
  }, [items, source]);

  if (!cfg || !cfg.crossSell?.enabled || !items.length) return null;

  const getCartMatch = (c) => {
    const v = c.variant || {};
    const size = getVariantSize(v);
    const color = getVariantColor(v);
    const cartLine = cartItems.find((item) => sameCartLine(item, c._id, size, color));
    return { size, color, cartLine, qty: cartLine?.quantity || 0 };
  };

  const handleAdd = async (c) => {
    if (busy === c._id) return;
    setBusy(c._id);
    try {
      const { size, color } = getCartMatch(c);
      const r = await addToCart(cardToCartProduct(c), size, color, 1);
      if (r?.success) {
        trackUpsell("add", c._id, source);
      } else if (r?.error) {
        toast.error(r.error);
      }
    } catch {
      toast.error("Could not add item to bag.");
    } finally {
      setBusy("");
    }
  };

  const handleStep = async (c, delta) => {
    if (busy === c._id) return;
    const { size, color, cartLine, qty } = getCartMatch(c);
    const lineSize = cartLine?.size || size;
    const lineColor = cartLine?.color || color;
    setBusy(c._id);
    try {
      if (qty + delta <= 0) {
        const res = await removeFromCart(c._id, lineSize, lineColor);
        if (res?.success === false && res?.error) toast.error(res.error);
      } else {
        const res = await updateQuantity(c._id, lineSize, lineColor, qty + delta);
        if (res?.success === false && res?.error) toast.error(res.error);
      }
    } finally {
      setBusy("");
    }
  };

  const CartControl = ({ c, compact }) => {
    const { qty } = getCartMatch(c);
    const isBusy = busy === c._id;

    if (qty > 0) {
      return (
        <div
          className={`flex items-center justify-between rounded-full border border-primary-200 bg-primary-50/70 px-1 ${
            compact ? "h-8 min-w-[76px]" : "h-9 w-full"
          }`}
        >
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleStep(c, -1)}
            aria-label={`Decrease quantity of ${c.name}`}
            className="flex h-full w-7 items-center justify-center text-primary-700 transition-colors hover:text-primary-900 disabled:opacity-50"
          >
            <Minus size={12} strokeWidth={2.2} />
          </button>
          <span className="text-xs font-semibold tabular-nums text-brand-text px-1">{qty}</span>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleStep(c, 1)}
            aria-label={`Increase quantity of ${c.name}`}
            className="flex h-full w-7 items-center justify-center text-primary-700 transition-colors hover:text-primary-900 disabled:opacity-50"
          >
            <Plus size={12} strokeWidth={2.2} />
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => handleAdd(c)}
        disabled={isBusy}
        aria-label={`Add ${c.name} to cart`}
        className={`inline-flex items-center justify-center gap-1 rounded-full bg-primary-600 font-semibold text-white transition hover:bg-primary-700 active:scale-95 disabled:opacity-60 ${
          compact ? "h-8 px-3 text-xs" : "h-9 w-full text-xs uppercase tracking-wider"
        }`}
      >
        <Plus size={13} strokeWidth={2.2} /> Add
      </button>
    );
  };

  const Price = ({ c }) => (
    <div className="flex items-baseline gap-1.5 flex-wrap">
      <span className="text-sm font-semibold tabular-nums text-brand-text">{formatINR(c.price)}</span>
      {c.realPrice > c.price && (
        <span className="text-xs tabular-nums text-text-muted line-through">{formatINR(c.realPrice)}</span>
      )}
    </div>
  );

  const title = cfg.messages?.crossSellTitle || "Frequently bought together";

  if (layout === "list") {
    return (
      <section className="mt-5 celora-card p-3.5 sm:p-4" aria-label={title}>
        <h3 className="mb-2.5 text-sm font-semibold text-brand-text">{title}</h3>
        <ul className="divide-y divide-border/70">
          {items.map((c) => (
            <li key={c._id} className="flex items-center gap-3 py-2.5 first:pt-1 last:pb-1">
              <Link to={productPath(c)} className="shrink-0 rounded-lg bg-[#FAF7F9] p-1 border border-border/60">
                <img
                  src={getProductImage(c)}
                  alt={c.name}
                  loading="lazy"
                  className="h-12 w-12 rounded-md object-contain"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  to={productPath(c)}
                  className="line-clamp-1 text-sm font-medium text-brand-text hover:text-primary-600 transition-colors"
                >
                  {c.name}
                </Link>
                <Price c={c} />
              </div>
              <div className="shrink-0">
                <CartControl c={c} compact />
              </div>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section className="mb-4 celora-card p-3.5 sm:p-4" aria-label={title}>
      <h3 className="mb-3 text-sm font-semibold text-brand-text sm:text-base">{title}</h3>
      <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
        {items.map((c) => (
          <div
            key={c._id}
            className="w-36 shrink-0 snap-start rounded-xl border border-border bg-surface p-2.5 flex flex-col sm:w-44"
          >
            <Link to={productPath(c)} className="block rounded-lg bg-[#FAF7F9] overflow-hidden aspect-square">
              <img
                src={getProductImage(c)}
                alt={c.name}
                loading="lazy"
                className="h-full w-full object-contain p-1.5"
              />
            </Link>
            <Link
              to={productPath(c)}
              className="mt-2 block line-clamp-2 min-h-[2.4rem] text-xs font-medium text-brand-text hover:text-primary-600 transition-colors sm:text-sm"
            >
              {c.name}
            </Link>
            <div className="mt-1 mb-2">
              <Price c={c} />
            </div>
            <div className="mt-auto">
              <CartControl c={c} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
