import React from "react";
import { productPath } from "../utils/productPath";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getMiniProducts } from "../services/productApi";
import ProductCard from "../components/Product/ProductCard";
import { useCombosModule } from "../hooks/useCombosEnabled";

export default function CombosPage() {
  const navigate = useNavigate();
  const { enabled, isLoading: settingsLoading } = useCombosModule();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["comboProducts", "all"],
    queryFn: () => getMiniProducts(1, 100, "", "", "", "", "", "true"),
    enabled,
  });

  if (!settingsLoading && !enabled) return <Navigate to="/" replace />;

  const products = data?.products || [];
  return (
    <section className="min-h-screen bg-brand-bg py-6 sm:py-10">
      <div className="celora-container">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-medium text-text-muted">
          <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
          <ChevronRight size={13} className="text-border-strong shrink-0" />
          <span className="text-brand-text">Combos</span>
        </nav>

        <div className="mb-7 rounded-2xl border border-border bg-surface px-5 py-6 text-center shadow-xs sm:mb-9 sm:py-8">
          <p className="celora-eyebrow mb-1.5">Value Sets</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-brand-text">
            Combos &amp; <span className="italic text-primary-600">Bundles</span>
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-text-secondary">
            Complete beauty routines bundled together with extra savings
          </p>
        </div>

        {isLoading && (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4 lg:gap-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="celora-card overflow-hidden">
                <div className="aspect-square bg-surface-muted/70 animate-pulse" />
                <div className="p-3.5 space-y-2">
                  <div className="h-3.5 w-3/4 rounded bg-surface-muted animate-pulse" />
                  <div className="h-4 w-1/3 rounded bg-surface-muted animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        )}

        {isError && (
          <p className="py-12 text-center text-sm text-danger-text">{error?.message || "Unable to load combos."}</p>
        )}

        {!isLoading && !isError && products.length === 0 && (
          <div className="celora-card py-12 px-6 text-center max-w-md mx-auto font-medium text-sm text-text-secondary">
            No combos right now
          </div>
        )}

        {!isLoading && !isError && products.length > 0 && (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4 lg:gap-5">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onProductClick={(slug) => navigate(productPath(slug))}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
