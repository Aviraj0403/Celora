import React, { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getProductsByCategorySlug } from "../../services/productApi";
import ProductCard from "../../components/Product/ProductCard";

export default function RelatedProduct({ categorySlug }) {
  const scrollRef = useRef(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["relatedProducts", categorySlug],
    queryFn: () => getProductsByCategorySlug(categorySlug, 1, 12),
    enabled: !!categorySlug,
  });

  const scroll = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: dir === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  if (isLoading) {
    return (
      <section className="py-4 w-full">
        <div className="h-7 w-48 rounded bg-surface-muted animate-pulse mb-6" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] rounded-2xl bg-surface-muted/70 animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (error || !data?.products?.length) {
    return null;
  }

  return (
    <section className="py-2 w-full">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <p className="celora-eyebrow mb-1">Curated Pairing</p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-brand-text leading-tight">
            You May Also <span className="italic text-primary-600">Like</span>
          </h2>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Scroll left"
            className="w-9 h-9 rounded-full celora-card flex items-center justify-center text-brand-text hover:text-primary-600"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Scroll right"
            className="w-9 h-9 rounded-full celora-card flex items-center justify-center text-brand-text hover:text-primary-600"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3.5 sm:gap-4 overflow-x-auto scrollbar-hide scroll-smooth snap-x snap-mandatory pb-2"
      >
        {data.products.map((product) => (
          <div key={product._id} className="snap-start shrink-0 w-[46%] sm:w-[30%] md:w-[22%] lg:w-[19%]">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
