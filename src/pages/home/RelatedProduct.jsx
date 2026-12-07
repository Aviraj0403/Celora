import React, { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { getProductsByCategorySlug } from "../../services/productApi"; // Adjust path if necessary
import ProductCard from "../../components/Product/ProductCard"; // Assuming ProductCard is a reusable component

export default function RelatedProduct({ categorySlug, excludeId }) {
  const scrollRef = useRef(null);

  // Fetch related products by category using React Query
  const { data, isLoading, error } = useQuery({
    queryKey: ["relatedProducts", categorySlug],
    queryFn: () => getProductsByCategorySlug(categorySlug, 1, 12),
    enabled: !!categorySlug, // Ensure query is triggered if categorySlug is available
  });

  const products = (data?.products || []).filter((product) => product._id !== excludeId);
  // Nothing to recommend (or still loading): show no heading rather than an empty block
  if (isLoading || error || products.length === 0) return null;

  return (
    <section className="w-full overflow-hidden py-10">
      <h2 className="title mb-6">You may also like</h2>
      <div ref={scrollRef} className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4">
        {products.map((product) => (
          <div key={product._id} className="w-[46%] shrink-0 snap-start md:w-[23.5%]">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
