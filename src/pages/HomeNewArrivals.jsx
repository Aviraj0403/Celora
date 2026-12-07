import React from "react";
import { useQuery } from "@tanstack/react-query";
import ProductRail from "../components/Product/ProductRail";
import { getMiniProducts } from "../services/productApi";

export default function HomeNewArrivals() {
  const { data, isLoading } = useQuery({
    queryKey: ["miniProducts", "home"],
    queryFn: () => getMiniProducts(1, 10),
  });
  return <ProductRail id="new-arrivals" title="New in" to="/new-products" products={data?.products} isLoading={isLoading} badge="New" />;
}
