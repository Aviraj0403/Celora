import React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getMenuCategories } from "../../services/categoryApi";

export default function MobileCategorySection() {
  const navigate = useNavigate();

  const { data: menuItems, isLoading, isError } = useQuery({
    queryKey: ["categories"],
    queryFn: getMenuCategories,
    onError: (err) => {
      console.error("Error fetching categories:", err);
    },
  });

  const handleCategoryClick = (slug) => {
    navigate(`/${slug}`);
  };

  return (
    <div className="block bg-gradient-to-b from-primary-100/50 via-brand-bg to-brand-bg pb-3 pt-4 md:hidden">
      <div className="scrollbar-hide flex items-start justify-start gap-4 overflow-x-auto px-4 pb-1">
        {isLoading &&
          Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex min-w-[72px] flex-col items-center gap-1.5">
              <div className="h-[68px] w-[68px] animate-pulse rounded-full bg-surface-muted" />
              <div className="h-2.5 w-12 animate-pulse rounded bg-surface-muted" />
            </div>
          ))}

        {isError && (
          <div className="w-full py-2 text-center text-xs text-danger-text">
            Unable to load categories right now.
          </div>
        )}

        {!isLoading &&
          !isError &&
          menuItems?.map((cat) => (
            <button
              type="button"
              key={cat._id}
              onClick={() => handleCategoryClick(cat.slug)}
              className="group flex min-w-[72px] flex-col items-center justify-center text-center transition active:scale-95"
            >
              <div className="mb-2 rounded-full bg-gradient-to-br from-primary-300 via-primary-500 to-accent-400 p-[2px] shadow-[0_6px_14px_-6px_rgba(232,0,113,0.55)] transition-shadow group-active:shadow-none">
                <div className="h-[64px] w-[64px] overflow-hidden rounded-full border-2 border-brand-bg bg-surface-muted">
                  <img
                    src={cat.image?.[1] || cat.image?.[0]}
                    alt={cat.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
              <span className="max-w-[74px] truncate text-[11px] font-medium tracking-wide text-surface-plum group-hover:text-primary-600">
                {cat.name}
              </span>
            </button>
          ))}
      </div>
    </div>
  );
}
