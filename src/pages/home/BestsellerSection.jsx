import React from "react";
import { useQuery } from "@tanstack/react-query";
import ProductRail from "../../components/Product/ProductRail";
import { getMiniProducts } from "../../services/productApi";

export default function BestsellerSection({ categorySlug }) {
  const { data, isLoading } = useQuery({
    queryKey: ["bestsellers", categorySlug],
    queryFn: () => getMiniProducts(1, 100, "", categorySlug, "", "true", "", "", ""),
  });
  return <ProductRail id="best-sellers" title="Best sellers" to="/new-products" products={data?.products} isLoading={isLoading} />;
}
