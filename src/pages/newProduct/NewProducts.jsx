import React, { useState } from "react";
import { productPath } from "../../utils/productPath";
import usePageMeta from "../../hooks/usePageMeta";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Sparkles } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getMiniProducts } from "../../services/productApi";
import NewArrivalPC from "../../components/Product/NewArrivalPC";

const NewProducts = () => {
  const navigate = useNavigate();
  usePageMeta({ title: "New Arrivals | Celora", description: "Explore the latest makeup, skincare, haircare and fragrance at Celora.", canonical: "/new-products" });
  const [page, setPage] = useState(1);

  // Fetch new products from API using React Query
  const { data: productsData, isLoading, isError, error } = useQuery({
    queryKey: ["miniProducts", { page, limit: 100, isBestSeller: false }],
    queryFn: () => getMiniProducts(page, 100, "", "", "", false),
    keepPreviousData: true,
  });

  // Handle navigation to product details page
  const handleProductClick = (slug) => {
    navigate(productPath(slug));
  };

  // Loading state
  if (isLoading) {
    return (
      <section className="bg-brand-bg py-8 md:py-12 min-h-[70vh]">
        <div className="celora-container">
          <div className="flex flex-col items-center mb-10">
            <div className="h-3 w-28 rounded bg-surface-muted animate-pulse mb-2" />
            <div className="h-9 w-52 rounded bg-surface-muted animate-pulse" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="celora-card overflow-hidden">
                <div className="aspect-square bg-surface-muted/70 animate-pulse" />
                <div className="p-3.5 space-y-2">
                  <div className="h-3.5 w-3/4 rounded bg-surface-muted animate-pulse" />
                  <div className="h-4 w-1/3 rounded bg-surface-muted animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Error handling state
  if (isError) {
    return (
      <section className="min-h-[60vh] flex items-center justify-center bg-brand-bg px-4">
        <div className="celora-card p-8 text-center max-w-md w-full border-danger-border">
          <p className="font-serif text-2xl font-medium text-brand-text mb-2">Unable to load products</p>
          <p className="text-sm text-danger-text">{error.message}</p>
        </div>
      </section>
    );
  }

  // Get the products list
  const products = productsData?.products || [];

  return (
    <section className="bg-brand-bg py-6 sm:py-10 min-h-screen">
      <div className="celora-container">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-medium text-text-muted">
          <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
          <ChevronRight size={13} className="text-border-strong shrink-0" />
          <span className="text-brand-text">New Arrivals</span>
        </nav>

        {/* Header Section */}
        <div className="mb-8 sm:mb-10 text-center">
          <p className="celora-eyebrow inline-flex items-center gap-1.5 justify-center mb-1.5">
            <Sparkles size={12} /> Fresh Drops
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-brand-text">
            New <span className="italic text-primary-600">Arrivals</span>
          </h1>
          <div className="mt-3 mx-auto h-px w-16 bg-border-strong" aria-hidden="true" />
          <p className="mt-3 text-sm text-text-secondary max-w-xl mx-auto">
            Browse makeup, lips, skincare, haircare and fragrance, and find what suits you.
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4 lg:gap-5">
          {products.map((product) => (
            <NewArrivalPC
              key={product._id}
              product={product}
              onProductClick={handleProductClick}
            />
          ))}
        </div>

        {(productsData?.pagination?.totalPages || 1) > 1 && (
          <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-3">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="celora-btn-secondary px-5 py-2.5 text-xs uppercase tracking-wider">Previous</button>
            <span className="px-4 py-2 bg-surface border border-border rounded-xl text-xs font-semibold text-brand-text tabular-nums">{page} / {productsData.pagination.totalPages}</span>
            <button type="button" disabled={page >= productsData.pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="celora-btn-secondary px-5 py-2.5 text-xs uppercase tracking-wider">Next</button>
          </nav>
        )}

        {products.length === 0 && (
          <div className="celora-card text-center py-12 px-6 max-w-md mx-auto text-text-secondary text-sm font-medium">
            No products available at the moment.
          </div>
        )}

      </div>
    </section>
  );
};

export default NewProducts;
