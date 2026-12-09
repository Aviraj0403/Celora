import React, { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getMenuCategories } from "../../services/categoryApi";

export default function CategorySlider() {
  const scrollRef = useRef(null);
  const navigate = useNavigate();

  let isDown = false;
  let startX;
  let scrollLeft;

  const { data: menuItems, isLoading, isError, error } = useQuery({
    queryKey: ["categories"],
    queryFn: getMenuCategories,
    onError: (err) => {
      console.error("Error fetching categories:", err);
    },
  });

  const handleCategoryClick = (slug) => {
    navigate(`/${slug}`);
  };

  const scroll = (direction) => {
    const { current } = scrollRef;
    if (!current) return;
    if (direction === "left") current.scrollBy({ left: -280, behavior: "smooth" });
    else current.scrollBy({ left: 280, behavior: "smooth" });
  };

  const handleMouseDown = (e) => {
    isDown = true;
    scrollRef.current.classList.add("cursor-grabbing");
    startX = e.pageX - scrollRef.current.offsetLeft;
    scrollLeft = scrollRef.current.scrollLeft;
  };
  const handleMouseLeave = () => {
    isDown = false;
    scrollRef.current?.classList.remove("cursor-grabbing");
  };
  const handleMouseUp = () => {
    isDown = false;
    scrollRef.current?.classList.remove("cursor-grabbing");
  };
  const handleMouseMove = (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.2;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  return (
    <section
      id="categories"
      className="relative w-full scroll-mt-24 overflow-hidden"
    >
      <div className="mx-auto">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="celora-eyebrow inline-flex items-center gap-1.5">
              <Sparkles size={12} strokeWidth={2} aria-hidden="true" />
              Shop by Category
            </p>
            <h2 className="mt-1 font-sans text-xl font-bold tracking-tight text-brand-text sm:text-2xl">
              Explore Beauty Categories
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate("/new-products")}
            className="celora-btn-secondary shrink-0 rounded-full !px-4 !py-2 text-xs font-semibold"
          >
            <span>Explore All</span>
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Previous categories"
            className="absolute left-1 top-[42%] z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/95 text-brand-text shadow-md backdrop-blur-sm transition hover:border-primary-600 hover:bg-primary-600 hover:text-white sm:flex"
          >
            <ChevronLeft size={17} />
          </button>

          <div
            ref={scrollRef}
            className="scrollbar-hide flex cursor-grab select-none gap-3 overflow-x-auto scroll-smooth pb-1 sm:gap-4"
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
          >
            {isLoading &&
              Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="w-[128px] shrink-0 animate-pulse overflow-hidden rounded-2xl border border-border bg-surface sm:w-[158px]"
                >
                  <div className="aspect-square w-full bg-surface-muted" />
                  <div className="mx-auto my-2.5 h-3 w-2/3 rounded bg-surface-muted" />
                </div>
              ))}

            {isError && (
              <p className="w-full py-10 text-center text-sm text-text-secondary">
                {error?.message || "Unable to load categories."}
              </p>
            )}

            {!isLoading &&
              !isError &&
              menuItems?.map((cat) => (
                <button
                  type="button"
                  key={cat._id}
                  onClick={() => handleCategoryClick(cat.slug)}
                  className="celora-card celora-card-interactive group flex w-[128px] shrink-0 flex-col overflow-hidden p-0 text-center hover:-translate-y-0.5 sm:w-[158px]"
                >
                  <div className="flex aspect-square w-full items-center justify-center overflow-hidden bg-gradient-to-b from-primary-50/50 to-surface p-3 sm:p-3.5">
                    <div className="h-full w-full overflow-hidden rounded-xl bg-surface">
                      <img
                        src={cat.image?.[0]}
                        alt={cat.name}
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                        loading="lazy"
                        draggable="false"
                      />
                    </div>
                  </div>
                  <div className="w-full border-t border-border/70 bg-surface px-2.5 py-2.5">
                    <h3 className="line-clamp-1 font-sans text-xs font-semibold text-brand-text transition-colors group-hover:text-primary-600 sm:text-[13px]">
                      {cat.name}
                    </h3>
                  </div>
                </button>
              ))}
          </div>

          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="Next categories"
            className="absolute right-1 top-[42%] z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/95 text-brand-text shadow-md backdrop-blur-sm transition hover:border-primary-600 hover:bg-primary-600 hover:text-white"
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
