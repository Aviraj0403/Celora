import React, { useEffect, useState } from "react";
import { productPath } from "../../utils/productPath";
import { useParams, useNavigate } from "react-router-dom";
import { getProductsByCategorySlug } from "../../services/productApi"; // Import the new API function
import ProductCard from "../../components/Product/ProductCard";
import NotFoundPage from "../PNF/NotFoundPage";
import usePageMeta from "../../hooks/usePageMeta"; // Import ProductCard component
import GrowthSlot from "../../growth/GrowthSlot";
// on catgory slug fetch products and show them with pagination by aviraj
export default function CategoryDetails() {
  const { categorySlug } = useParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryName, setCategoryName] = useState("");

  // Fetch products by category and set the category name
  const fetchProducts = async (page = 1) => {
    setLoading(true);
    setError(null);

    try {
      const data = await getProductsByCategorySlug(categorySlug, page, 100);
      if (data.success) {
        setProducts(data.products);
        setPagination(data.pagination);
        setCurrentPage(page);
        // console.log("Fetched Products:", data.products);
        setCategoryName(data.categoryName || categorySlug); // Assuming API returns categoryName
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
  }, [categorySlug, currentPage]);

  usePageMeta({
    title: categoryName ? `${categoryName} | Celora` : undefined,
    description: categoryName ? `Shop ${categoryName} online at Celora, with delivery in India.` : undefined,
    canonical: window.location.pathname,
  });

  if (loading) {
    return <div className="shell section min-h-[70vh]" role="status" aria-live="polite">Loading products…</div>;
  }

  // An unknown / mistyped slug (the API returns no category) shows the 404 page instead of an empty shell.
  if (error) {
    return <NotFoundPage />;
  }
  // Navigate to product detail page
  const handleProductClick = (productId) => {
    navigate(productPath(productId));
  };

  return (
    <section className="section min-h-[70vh]">
      <GrowthSlot name="categoryPage.seo" categorySlug={categorySlug} />
      <div className="shell">
        {/* Heading */}
        <div className="mb-8 md:mb-10">
          <h1 className="text-4xl capitalize md:text-5xl">{categoryName || categorySlug}</h1>
          <p className="mt-2 text-sm text-brand-text/60">{products.length} {products.length === 1 ? "product" : "products"}</p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4 md:gap-x-6 md:gap-y-10">
          {products.length === 0 ? (
            <div>No products found in this category.</div>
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

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-12 flex justify-center items-center gap-4">
            <button
              onClick={() => fetchProducts(currentPage - 1)}
              disabled={currentPage <= 1}
              className="px-6 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium shadow-md hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 transition-all active:scale-95"
            >
              Previous
            </button>
            <span className="px-4 py-2 bg-secondary-50 text-brand-text rounded-lg font-semibold shadow-inner">{currentPage} / {pagination.totalPages}</span>
            <button
              onClick={() => fetchProducts(currentPage + 1)}
              disabled={currentPage >= pagination.totalPages}
              className="px-6 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium shadow-md hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 transition-all active:scale-95"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
