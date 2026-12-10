import React, { useRef, useEffect } from "react";
import { productPath } from "../../utils/productPath";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import BestSellPC from "../../components/Product/ProductCard";
import { getMiniProducts } from "../../services/productApi";
import useCombosEnabled from "../../hooks/useCombosEnabled";

export default function ComboSection({ categorySlug }) {
  const navigate = useNavigate();
  const combosOn = useCombosEnabled();
  const carouselRef = useRef(null);
  const isCarouselPaused = useRef(false);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["isCombo", categorySlug],
    queryFn: () =>
      getMiniProducts(1, 100, "", categorySlug, "", "", "", "true"),
    enabled: combosOn,
  });

  const scroll = (direction) => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    carousel.scrollBy({
      left: direction === "left" ? -carousel.offsetWidth / 2 : carousel.offsetWidth / 2,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const carousel = carouselRef.current;
      if (!carousel || isCarouselPaused.current) return;
      const reachedEnd =
        carousel.scrollLeft + carousel.offsetWidth >= carousel.scrollWidth - 2;
      if (reachedEnd) carousel.scrollTo({ left: 0, behavior: "smooth" });
      else carousel.scrollBy({ left: carousel.offsetWidth / 2, behavior: "smooth" });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const products = data?.products || [];

  if (!combosOn) return null;

  return (
    <section
      id="combo-products"
      className="scroll-mt-24 overflow-x-hidden bg-transparent"
    >
      <div className="relative mx-auto min-w-0 max-w-full">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="celora-eyebrow mb-1">Value Beauty Sets</p>
            <h2 className="font-sans text-xl font-bold leading-tight text-brand-text sm:text-2xl">
              Curated <span className="text-primary-600">Combos &amp; Kits</span>
            </h2>
            <p className="mt-1 text-xs text-text-secondary sm:text-sm">
              Complete routines bundled together for extra savings
            </p>
          </div>

          <Link
            to="/combos"
            className="celora-btn-secondary shrink-0 rounded-full !px-3.5 !py-2 text-xs font-semibold sm:!px-4"
          >
            <span className="sm:hidden">View All</span>
            <span className="hidden sm:inline">View All Combos</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Previous products"
            className="absolute left-1 top-[40%] z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/95 text-brand-text shadow-md backdrop-blur-sm transition hover:border-primary-600 hover:bg-primary-600 hover:text-white sm:flex"
          >
            <ChevronLeft size={17} />
          </button>

          <div
            ref={carouselRef}
            className="scrollbar-hide flex max-w-full snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-1 pt-0.5 sm:gap-4"
            onMouseEnter={() => {
              isCarouselPaused.current = true;
            }}
            onMouseLeave={() => {
              isCarouselPaused.current = false;
            }}
            onTouchStart={() => {
              isCarouselPaused.current = true;
            }}
            onTouchEnd={() => {
              isCarouselPaused.current = false;
            }}
          >
            {isLoading &&
              Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="basis-[calc((100%_-_12px)/2)] shrink-0 animate-pulse snap-start sm:basis-[calc((100%_-_32px)/3)] md:basis-[calc((100%_-_48px)/4)] lg:basis-[calc((100%_-_64px)/5)]"
                >
                  <div className="aspect-square rounded-2xl bg-surface-muted" />
                  <div className="mt-3 h-3.5 w-3/4 rounded bg-surface-muted" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-surface-muted" />
                </div>
              ))}

            {isError && (
              <p className="w-full py-12 text-center text-sm text-primary-600">
                {error?.message || "Unable to load products."}
              </p>
            )}

            {!isLoading && !isError && products.length === 0 && (
              <p className="w-full py-12 text-center text-sm text-text-muted">No products available.</p>
            )}

            {!isLoading &&
              !isError &&
              products.map((product) => (
                <div
                  key={product._id}
                  className="min-w-0 basis-[calc((100%_-_12px)/2)] shrink-0 snap-start sm:basis-[calc((100%_-_32px)/3)] md:basis-[calc((100%_-_48px)/4)] lg:basis-[calc((100%_-_64px)/5)]"
                >
                  <BestSellPC
                    product={product}
                    onProductClick={(productId) => navigate(productPath(productId))}
                  />
                </div>
              ))}
          </div>

          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Next products"
            className="absolute right-1 top-[40%] z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/95 text-brand-text shadow-md backdrop-blur-sm transition hover:border-primary-600 hover:bg-primary-600 hover:text-white sm:flex"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
