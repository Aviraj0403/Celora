import React, { useEffect, useState } from "react";
import { productPath } from "../../utils/productPath";
import { useParams, useNavigate } from "react-router-dom";
import { getProductsByCategoryAndSubCategorySlug } from "../../services/productApi"; // Assuming this is the correct API call
import ProductCard from "../../components/Product/ProductCard";
import NotFoundPage from "../PNF/NotFoundPage";
import usePageMeta from "../../hooks/usePageMeta";

export default function CategorySubCategoryDetails() {
  const { categorySlug, subCategorySlug } = useParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryName, setCategoryName] = useState("");
  const [subCategoryName, setSubCategoryName] = useState("");

  const fetchProducts = async (page = 1) => {
    setLoading(true);
    setError(null);

    try {
      const data = await getProductsByCategoryAndSubCategorySlug(categorySlug, subCategorySlug, page, 20);
      if (data.success) {
        setProducts(data.products);
        setPagination(data.pagination);
        setCurrentPage(page);
        setCategoryName(data.categoryName || categorySlug); // Assuming the API returns categoryName
        setSubCategoryName(data.subCategoryName || subCategorySlug); // Assuming the API returns subCategoryName
      } else {
        setError("Failed to load products");
      }
    } catch (error) {
      setError("Error fetching products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(currentPage);
  }, [categorySlug, subCategorySlug, currentPage]);

  usePageMeta({
    title: (subCategoryName || categoryName) ? `${(subCategoryName || categoryName)} | Celora` : undefined,
    description: (subCategoryName || categoryName) ? `Shop ${(subCategoryName || categoryName)} online at Celora, with delivery in India.` : undefined,
    canonical: window.location.pathname,
  });

  if (loading) {
    return <div role="status" aria-live="polite">Loading products...</div>;
  }

  // An unknown / mistyped slug (the API returns no category) shows the 404 page instead of an empty shell.
  if (error) {
    return <NotFoundPage />;
  }

  const handleProductClick = (productId) => {
    navigate(productPath(productId));
  };

  return (
    <section className="section min-h-[70vh]">
      <div className="shell">
        <p className="eyebrow">{categoryName}</p>
        <h1 className="title mb-8 mt-1">{subCategoryName}</h1>

        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6 md:gap-y-10">
          {products.length === 0 ? (
            <p className="lede col-span-full">Nothing here yet. New products are on the way.</p>
          ) : (
            products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onProductClick={handleProductClick}
              />
            ))
          )}
        </div>

        {pagination.totalPages > 1 && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => fetchProducts(currentPage - 1)}
              disabled={currentPage <= 1}
              className="btn btn-line min-h-11 px-5 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="mx-4">{currentPage} / {pagination.totalPages}</span>
            <button
              onClick={() => fetchProducts(currentPage + 1)}
              disabled={currentPage >= pagination.totalPages}
              className="btn btn-line min-h-11 px-5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
