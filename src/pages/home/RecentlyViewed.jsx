import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getRecentlyViewed } from "../../utils/recentlyViewed";
import { productPath } from "../../utils/productPath";

/** The last few products this shopper opened, so they can pick up where they left off. Hidden until there is something to show. */
export default function RecentlyViewed() {
  const [items, setItems] = useState([]);
  useEffect(() => setItems(getRecentlyViewed()), []);
  if (items.length === 0) return null;

  return (
    <section aria-label="Recently viewed">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="celora-eyebrow mb-1">Pick up where you left off</p>
          <h2 className="font-sans text-xl font-bold leading-tight text-brand-text sm:text-2xl">Recently viewed</h2>
        </div>
        <button
          type="button"
          onClick={() => {
            try { localStorage.removeItem("celora:recently-viewed"); } catch { /* ignore */ }
            setItems([]);
          }}
          className="min-h-10 text-xs font-medium text-text-muted underline-offset-4 hover:text-brand-text hover:underline"
        >
          Clear
        </button>
      </div>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide sm:mx-0 sm:px-0">
        {items.map((p) => (
          <Link
            key={p.id}
            to={productPath({ slug: p.slug, _id: p.id })}
            className="group w-36 shrink-0 snap-start sm:w-44"
          >
            <div className="aspect-square overflow-hidden rounded-xl border border-border bg-surface-muted">
              {p.image && <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />}
            </div>
            <p className="mt-2 line-clamp-2 text-sm font-medium leading-snug text-brand-text">{p.name}</p>
            {p.price > 0 && <p className="mt-0.5 text-sm font-semibold tabular-nums text-primary-700">₹{p.price.toLocaleString("en-IN")}</p>}
          </Link>
        ))}
      </div>
    </section>
  );
}
