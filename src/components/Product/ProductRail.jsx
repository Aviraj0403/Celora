import React from "react";
import { Link } from "react-router-dom";
import ProductCard from "./ProductCard";

/** A titled row of products: swipeable on phones, a four-column grid from tablet up. */
export default function ProductRail({ id, title, to, products = [], isLoading, badge, limit = 8 }) {
  if (!isLoading && products.length === 0) return null;
  const item = "w-[44vw] max-w-[220px] shrink-0 snap-start md:w-auto md:max-w-none";

  return (
    <section id={id} className="section scroll-mt-24" aria-label={title}>
      <div className="shell">
        <div className="mb-6 flex items-center justify-between gap-4 md:mb-10">
          <h2 className="title">{title}</h2>
          {to && <Link to={to} className="text-link shrink-0">View all</Link>}
        </div>
        <div className="scrollbar-hide -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-x-6 md:gap-y-10 md:overflow-visible md:px-0">
          {isLoading
            ? Array.from({ length: 4 }, (_, i) => <div key={i} className={item}><div className="aspect-[4/5] animate-pulse bg-primary-50" /></div>)
            : products.slice(0, limit).map((product) => (
                <div key={product._id} className={item}><ProductCard product={product} badge={badge} /></div>
              ))}
        </div>
      </div>
    </section>
  );
}
