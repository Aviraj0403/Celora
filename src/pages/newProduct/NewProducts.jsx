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
    <section className="bg-[#fbf3f1] py-10 sm:py-14 min-h-screen">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6">
        
        {/* Header Section */}
        <div className="mb-12 text-center">
          <h2 className="font-serif text-3xl font-bold text-[#c4446a] sm:text-4xl">
            New Arrivals
          </h2>
          <div className="mx-auto mt-4 flex items-center justify-center gap-2">
            <div className="h-px w-12 bg-[#c4446a]/40"></div>
            <div className="h-2 w-2 rotate-45 bg-[#c4446a]"></div>
            <div className="h-px w-12 bg-[#c4446a]/40"></div>
          </div>
          <p className="mt-4 text-sm font-medium text-[#5d3c51] max-w-2xl mx-auto">
            Browse makeup, lips, skincare, haircare and fragrance, and find what suits you.
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:gap-6">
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
