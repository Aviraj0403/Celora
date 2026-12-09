import React, { useEffect, useRef, useState } from "react";
import { productPath } from "../../utils/productPath";
import {
  ArrowRight,
  ChevronRight,
  Clock3,
  Flame,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  getMenuCategories,
  getSearchSuggestions,
} from "../../services/categoryApi";
import { getMiniProducts } from "../../services/productApi";
import usePageMeta from "../../hooks/usePageMeta";
import { track } from "../../marketing/api";

const readRecentSearches = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("recentSearches"));
    return Array.isArray(saved) ? saved.slice(0, 5) : [];
  } catch {
    return [];
  }
};

const getProductImage = (product) =>
  product?.pimages?.[0] ||
  product?.pimage ||
  product?.image?.[0] ||
  product?.image ||
  "/logo.svg";

const getProductPrice = (product) => {
  const variant = Array.isArray(product?.variants)
    ? product.variants[0]
    : product?.variants;

  return {
    price: product?.price ?? variant?.price,
    originalPrice:
      product?.originalPrice ?? product?.realPrice ?? variant?.realPrice,
  };
};

export default function MobileSearchPage() {
  usePageMeta({ title: "Search | Celora", description: "Search Celora beauty products.", noindex: true });
  const { data: popularData } = useQuery({
    queryKey: ["popularSearches"],
    queryFn: () => getMiniProducts(1, 6, "", "", "", "true"),
    staleTime: 10 * 60 * 1000,
  });
  const POPULAR_SEARCHES = (popularData?.products || []).map((p) => p?.name).filter(Boolean).slice(0, 5);
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
  const [recentSearches, setRecentSearches] = useState(readRecentSearches);
  const navigate = useNavigate();
  const inputRef = useRef(null);

  useEffect(() => {
    const paramQuery = searchParams.get("q") || "";
    if (paramQuery) {
      setQuery(paramQuery);
      setDebouncedQuery(paramQuery.trim());
    }
  }, [searchParams]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 350);

    return () => window.clearTimeout(timer);
  }, [query]);

  const {
    data: menuItems = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: getMenuCategories,
  });

  const {
    data: suggestions = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["searchSuggestions", debouncedQuery],
    queryFn: () => getSearchSuggestions(debouncedQuery),
    enabled: debouncedQuery.length > 1,
  });

  const saveSearch = (searchTerm) => {
    const cleanTerm = searchTerm.trim();
    if (!cleanTerm) return;
    track("Search", { search_string: cleanTerm.slice(0, 100) });

    const updated = [
      cleanTerm,
      ...recentSearches.filter(
        (item) => item.toLowerCase() !== cleanTerm.toLowerCase(),
      ),
    ].slice(0, 5);

    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  };

  const handleSuggestedSearch = (searchTerm) => {
    setQuery(searchTerm);
    saveSearch(searchTerm);
    inputRef.current?.focus();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    saveSearch(query);
    inputRef.current?.blur();
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem("recentSearches");
  };

  const removeRecentSearch = (searchTerm) => {
    const updated = recentSearches.filter((item) => item !== searchTerm);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  };

  const handleProductClick = (product) => {
    saveSearch(query);
    navigate(productPath(product));
  };

  const hasQuery = query.trim().length > 0;
  const canSearch = debouncedQuery.length > 1;

  return (
    <div className="min-h-screen bg-brand-bg pb-24 text-brand-text md:pb-12">
      <div className="sticky top-0 z-40 border-b border-border bg-surface/95 px-4 py-3 shadow-[0_4px_16px_rgba(42,26,36,0.05)] backdrop-blur-md md:px-8 md:py-4">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex max-w-3xl items-center gap-2.5"
        >
          <label className="relative flex-1">
            <span className="sr-only">Search beauty products</span>
            <Search
              size={18}
              strokeWidth={1.8}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-secondary-700"
            />
            <input
              ref={inputRef}
              type="search"
              inputMode="search"
              autoComplete="off"
              placeholder="Search lipstick, serum, perfume..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-12 w-full rounded-xl border border-border bg-brand-bg pl-11 pr-10 text-sm text-brand-text outline-none transition placeholder:text-text-muted focus:border-primary-600 focus:bg-surface focus:ring-2 focus:ring-primary-500/15 sm:h-13 sm:text-base"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-text-muted transition hover:bg-surface-muted hover:text-primary-600"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </label>
          <button
            type="submit"
            disabled={!hasQuery}
            className="celora-btn-primary h-12 w-12 shrink-0 !p-0 sm:h-13 sm:w-auto sm:!px-6"
            aria-label="Search"
          >
            <Search size={18} className="sm:hidden" />
            <span className="hidden text-sm font-medium sm:inline">Search</span>
          </button>
        </form>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 md:py-8">
        {hasQuery ? (
          <section aria-live="polite">
            {query.trim().length === 1 && (
              <div className="celora-card px-6 py-12 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-surface-muted text-secondary-700">
                  <Search size={24} strokeWidth={1.6} />
                </span>
                <h2 className="mt-4 font-serif text-2xl font-medium text-brand-text">
                  Keep typing your search
                </h2>
                <p className="mt-1.5 text-sm text-text-secondary">
                  Enter at least two letters to see matching products.
                </p>
              </div>
            )}

            {canSearch && isLoading && (
              <div>
                <div className="mb-5 h-6 w-44 animate-pulse rounded-lg bg-surface-muted" />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div
                      key={index}
                      className="celora-card overflow-hidden p-3"
                    >
                      <div className="aspect-square animate-pulse rounded-xl bg-surface-muted" />
                      <div className="mt-3 h-3.5 w-full animate-pulse rounded bg-surface-muted" />
                      <div className="mt-2 h-3 w-2/3 animate-pulse rounded bg-surface-muted" />
                      <div className="mb-1 mt-4 h-4 w-1/2 animate-pulse rounded bg-secondary-100" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {canSearch && isError && (
              <div className="celora-card px-6 py-14 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-danger-bg text-danger-text">
                  <X size={24} strokeWidth={1.75} />
                </span>
                <h2 className="mt-4 font-serif text-2xl font-medium text-brand-text">
                  We could not complete your search
                </h2>
                <p className="mt-1.5 text-sm text-text-secondary">
                  Please check your connection and try again.
                </p>
              </div>
            )}

            {canSearch && !isLoading && !isError && suggestions.length > 0 && (
              <div>
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="celora-eyebrow">Search results</p>
                    <h2 className="mt-1 font-serif text-2xl font-medium text-brand-text sm:text-3xl">
                      Results for “{debouncedQuery}”
                    </h2>
                  </div>
                  <span className="shrink-0 rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-brand-text">
                    {suggestions.length} {suggestions.length === 1 ? "item" : "items"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
                  {suggestions.map((item) => {
                    const { price, originalPrice } = getProductPrice(item);

                    return (
                      <button
                        type="button"
                        key={item._id || item.slug}
                        onClick={() => handleProductClick(item)}
                        className="celora-card celora-card-interactive group overflow-hidden p-2.5 text-left hover:-translate-y-0.5 sm:p-3"
                      >
                        <div className="relative aspect-square overflow-hidden rounded-xl bg-surface-muted/70">
                          <img
                            src={getProductImage(item)}
                            alt={item.name}
                            className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-105"
                            loading="lazy"
                            onError={(event) => {
                              event.currentTarget.src = "/logo.svg";
                            }}
                          />
                          {item.discount > 0 && (
                            <span className="absolute left-2 top-2 rounded-md bg-primary-600 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white">
                              {item.discount}% OFF
                            </span>
                          )}
                        </div>

                        <div className="px-1 pb-1 pt-3">
                          <p className="line-clamp-2 min-h-9 text-xs font-medium leading-[18px] text-brand-text transition group-hover:text-primary-600 sm:text-sm">
                            {item.name}
                          </p>
                          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
                            {price != null ? (
                              <span className="text-sm font-semibold text-primary-600 sm:text-base">
                                ₹{price}
                              </span>
                            ) : (
                              <span className="text-xs font-medium text-secondary-700">
                                View details
                              </span>
                            )}
                            {originalPrice != null && Number(originalPrice) > Number(price) && (
                              <span className="text-[11px] text-text-muted line-through sm:text-xs">
                                ₹{originalPrice}
                              </span>
                            )}
                            <ArrowRight
                              size={15}
                              className="ml-auto text-secondary-600 transition-transform group-hover:translate-x-1"
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {canSearch && !isLoading && !isError && suggestions.length === 0 && (
              <div className="celora-card px-6 py-14 text-center">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-surface-muted text-secondary-700">
                  <ShoppingBag size={26} strokeWidth={1.5} />
                </span>
                <h2 className="mt-4 font-serif text-2xl font-medium text-brand-text">
                  No matches yet
                </h2>
                <p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-text-secondary">
                  Try a broader word like “lipstick” or “serum”, or explore one of
                  our categories below.
                </p>
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="celora-btn-primary mt-5 rounded-full"
                >
                  Explore categories
                </button>
              </div>
            )}
          </section>
        ) : (
          <div className="space-y-8">
            {recentSearches.length > 0 && (
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock3 size={16} className="text-secondary-700" />
                    <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-text-secondary">
                      Recent searches
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="text-xs font-medium text-primary-600 hover:underline"
                  >
                    Clear all
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((searchTerm) => (
                    <span
                      key={searchTerm}
                      className="flex items-center overflow-hidden rounded-full border border-border bg-surface shadow-xs"
                    >
                      <button
                        type="button"
                        onClick={() => handleSuggestedSearch(searchTerm)}
                        className="py-2 pl-3.5 pr-2 text-xs font-medium text-text-secondary transition hover:text-primary-600 sm:text-sm"
                      >
                        {searchTerm}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRecentSearch(searchTerm)}
                        className="mr-1 grid h-7 w-7 place-items-center rounded-full text-text-muted transition hover:bg-surface-muted hover:text-primary-600"
                        aria-label={`Remove ${searchTerm} from recent searches`}
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>
              </section>
            )}

            {POPULAR_SEARCHES.length > 0 && (
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Flame size={16} className="text-secondary-700" />
                  <h2 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-text-secondary">
                    Popular right now
                  </h2>
                </div>
                <div className="celora-card overflow-hidden">
                  {POPULAR_SEARCHES.map((item, index) => (
                    <button
                      type="button"
                      key={item}
                      onClick={() => handleSuggestedSearch(item)}
                      className="group flex w-full items-center gap-3.5 border-b border-border/70 px-4 py-3.5 text-left transition-colors last:border-b-0 hover:bg-brand-bg sm:px-5"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-muted font-serif text-xs font-semibold text-secondary-700">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1 text-sm font-medium text-brand-text group-hover:text-primary-600">
                        {item}
                      </span>
                      <ChevronRight
                        size={16}
                        className="text-text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary-600"
                      />
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section>
              <div className="mb-4">
                <h2 className="font-serif text-2xl font-medium text-brand-text sm:text-3xl">
                  Shop by Category
                </h2>
                <p className="mt-1 text-xs text-text-muted">Browse every beauty category</p>
              </div>

              {isCategoriesLoading && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-44 animate-pulse rounded-2xl bg-surface-muted"
                    />
                  ))}
                </div>
              )}

              {isCategoriesError && (
                <p className="celora-card px-4 py-8 text-center text-sm text-primary-600">
                  Categories are unavailable right now. Please try again later.
                </p>
              )}

              {!isCategoriesLoading && !isCategoriesError && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {menuItems.map((category) => (
                    <button
                      type="button"
                      key={category._id || category.slug}
                      onClick={() => navigate(`/${category.slug}`)}
                      className="celora-card celora-card-interactive group overflow-hidden p-2.5 text-center hover:-translate-y-0.5"
                    >
                      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-surface-muted/70">
                        <img
                          src={category.image?.[0]}
                          alt={category.name}
                          className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                      <span className="mt-3 block line-clamp-1 text-xs font-medium text-brand-text transition group-hover:text-primary-600 sm:text-sm">
                        {category.name}
                      </span>
                      <span className="mb-1 mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-secondary-700">
                        Explore <ArrowRight size={11} />
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
