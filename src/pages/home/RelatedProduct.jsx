import React, { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { getProductsByCategorySlug } from "../../services/productApi"; // Adjust path if necessary
import ProductCard from "../../components/Product/ProductCard"; // Assuming ProductCard is a reusable component

export default function RelatedProduct({ categorySlug }) {
  const scrollRef = useRef(null);

  // Fetch related products by category using React Query
  const { data, isLoading, error } = useQuery({
    queryKey: ["relatedProducts", categorySlug],
    queryFn: () => getProductsByCategorySlug(categorySlug, 1, 12),
    enabled: !!categorySlug, // Ensure query is triggered if categorySlug is available
  });

  // Handle loading and error states
  if (isLoading) {
    return <div>Loading related products...</div>;
  }

  if (error) {
    return <div>Error loading related products</div>;
  }

  return (
    <section className="w-full overflow-hidden py-8">
      <div className="w-full max-w-[100vw]">
        <h2 className="title mb-6">You may also like</h2>

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth cursor-grab active:cursor-grabbing select-none snap-x snap-mandatory pb-4"
        >
          {data?.products?.map((product) => (
            <div key={product._id} className="snap-start flex-shrink-0 w-[47%] md:w-[23.5%]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
