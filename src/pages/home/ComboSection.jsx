import React from "react";
import { useQuery } from "@tanstack/react-query";
import ProductRail from "../../components/Product/ProductRail";
import { getMiniProducts } from "../../services/productApi";
import useCombosEnabled from "../../hooks/useCombosEnabled";

export default function ComboSection({ categorySlug }) {
  const combosOn = useCombosEnabled();
  const { data, isLoading } = useQuery({
    queryKey: ["isCombo", categorySlug],
    queryFn: () => getMiniProducts(1, 100, "", categorySlug, "", "", "", "true"),
    enabled: combosOn,
  });
  if (!combosOn) return null;
  return <ProductRail id="combo-products" title="Sets and combos" to="/combos" products={data?.products} isLoading={isLoading} />;
}
