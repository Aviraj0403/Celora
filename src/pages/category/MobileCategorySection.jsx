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
    <div className="block border-b border-border bg-surface py-3.5 md:hidden">
      <div className="scrollbar-hide flex items-start justify-start gap-3.5 overflow-x-auto px-4">
        {isLoading &&
          Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex min-w-[68px] flex-col items-center gap-1.5">
              <div className="h-16 w-16 animate-pulse rounded-full bg-surface-muted" />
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
              className="group flex min-w-[68px] flex-col items-center justify-center text-center transition active:scale-95"
            >
              <div className="mb-1.5 h-16 w-16 overflow-hidden rounded-full border-2 border-primary-200 bg-primary-50/40 p-0.5 transition-all group-hover:border-primary-600">
                <img
                  src={cat.image?.[1] || cat.image?.[0]}
                  alt={cat.name}
                  className="h-full w-full rounded-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <span className="max-w-[74px] truncate text-[11px] font-semibold text-brand-text group-hover:text-primary-600">
                {cat.name}
              </span>
            </button>
          ))}
      </div>
    </div>
  );
}
