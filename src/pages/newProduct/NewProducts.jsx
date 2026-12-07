import React, { useState } from "react";
import { productPath } from "../../utils/productPath";
import usePageMeta from "../../hooks/usePageMeta";
import { useNavigate } from "react-router-dom";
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
      <div className="flex min-h-[50vh] items-center justify-center bg-[#fbf3f1]">
        <div className="text-lg font-medium text-[#c4446a]">Loading new arrivals...</div>
      </div>
    );
  }

  // Error handling state
  if (isError) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center bg-[#fbf3f1]">
        <div className="text-lg font-medium text-red-800">Unable to load products: {error.message}</div>
      </div>
    );
  }

  // Get the products list
  const products = productsData?.products || [];

  return (
    <section className="section min-h-[70vh]">
      <div className="shell">
        
        <div className="mb-8 md:mb-10">
          <h1 className="text-4xl md:text-5xl">New in</h1>
          <p className="lede mt-2">The latest additions to the store.</p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6 md:gap-y-10">
          {products.map((product) => (
            <NewArrivalPC
              key={product._id}
              product={product}
              onProductClick={handleProductClick}
            />
          ))}
        </div>

        {(productsData?.pagination?.totalPages || 1) > 1 && (
          <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-4 text-sm font-semibold text-[#5d3c51]">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-[#c4446a]/40 px-4 py-2 disabled:opacity-40">Previous</button>
            <span>{page} / {productsData.pagination.totalPages}</span>
            <button type="button" disabled={page >= productsData.pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-[#c4446a]/40 px-4 py-2 disabled:opacity-40">Next</button>
          </nav>
        )}

        {products.length === 0 && (
          <div className="text-center py-12 text-[#5d3c51] font-medium">
            No products available at the moment.
          </div>
        )}

      </div>
    </section>
  );
};

export default NewProducts;
