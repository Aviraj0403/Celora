import React, { useEffect, useState } from "react";
import { productPath } from "../../utils/productPath";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ChevronRight, PackageOpen } from "lucide-react";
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
    return (
      <section role="status" aria-live="polite" aria-label="Loading products" className="py-8 md:py-12 bg-brand-bg min-h-[70vh]">
        <div className="celora-container">
          <div className="h-4 w-36 rounded bg-surface-muted animate-pulse mb-6" />
          <div className="flex flex-col items-center mb-10">
            <div className="h-3 w-24 rounded bg-surface-muted animate-pulse mb-2" />
            <div className="h-9 w-56 rounded bg-surface-muted animate-pulse" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="celora-card overflow-hidden">
                <div className="aspect-square bg-surface-muted/70 animate-pulse" />
                <div className="p-3.5 space-y-2">
                  <div className="h-3.5 w-3/4 rounded bg-surface-muted animate-pulse" />
                  <div className="h-4 w-1/3 rounded bg-surface-muted animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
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
    <section className="py-6 md:py-10 bg-brand-bg min-h-[70vh]">
      <GrowthSlot name="categoryPage.seo" categorySlug={categorySlug} />
      <div className="celora-container">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-medium text-text-muted">
          <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
          <ChevronRight size={13} className="text-border-strong shrink-0" />
          <span className="text-brand-text truncate">{categoryName || categorySlug}</span>
        </nav>

        {/* Heading */}
        <div className="mb-7 rounded-2xl border border-border bg-surface px-5 py-6 text-center shadow-xs sm:mb-9 sm:py-7">
          <p className="celora-eyebrow mb-1.5">Collection</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-brand-text">
            {categoryName || categorySlug}
          </h1>
          <p className="mt-2 text-xs font-medium text-text-muted">
            {products.length} {products.length === 1 ? "product" : "products"} available
          </p>
        </div>

        {/* Product Grid */}
        {products.length === 0 ? (
          <div className="celora-card py-14 px-6 text-center max-w-md mx-auto">
            <PackageOpen size={36} strokeWidth={1.5} className="mx-auto text-text-muted mb-3" />
            <h2 className="font-serif text-2xl font-medium text-brand-text mb-1">No products found</h2>
            <p className="text-sm text-text-secondary mb-6">There are no items in this category right now.</p>
            <Link to="/" className="celora-btn-primary text-xs uppercase tracking-wider">Explore Home</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4 lg:gap-5">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onProductClick={handleProductClick}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-10 flex justify-center items-center gap-3">
            <button
              onClick={() => fetchProducts(currentPage - 1)}
              disabled={currentPage <= 1}
              className="celora-btn-secondary px-5 py-2.5 text-xs uppercase tracking-wider"
            >
              Previous
            </button>
            <span className="px-4 py-2 bg-surface border border-border text-brand-text rounded-xl text-xs font-semibold tabular-nums">
              {currentPage} / {pagination.totalPages}
            </span>
            <button
              onClick={() => fetchProducts(currentPage + 1)}
              disabled={currentPage >= pagination.totalPages}
              className="celora-btn-secondary px-5 py-2.5 text-xs uppercase tracking-wider"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
