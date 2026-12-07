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
    <section className="py-10 bg-brand-bg">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-primary-500 mb-8 text-center">
          {categoryName} : {subCategoryName }
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {products.length === 0 ? (
            <div>No products found in this category and subcategory.</div>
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
              className="px-4 py-2 bg-primary-500 text-white rounded-md disabled:opacity-50"
            >
              Previous
            </button>
            <span className="mx-4">{currentPage} / {pagination.totalPages}</span>
            <button
              onClick={() => fetchProducts(currentPage + 1)}
              disabled={currentPage >= pagination.totalPages}
              className="px-4 py-2 bg-primary-500 text-white rounded-md disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
