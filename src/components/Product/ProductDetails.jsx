import React, { useState, useEffect } from "react";
import { rememberViewed } from "../../utils/recentlyViewed";
import { productPath } from "../../utils/productPath";
import GrowthSlot from "../../growth/GrowthSlot";
import useStoreModule from "../../hooks/useStoreModule";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Star,
  Heart,
  Truck,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  Zap,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Tag,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { toggleWishlistHelper, isProductInWishlist } from "../../utils/wishlistHelper";
import { toast } from "../../utils/toast";
import { useAuth } from "../../context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { getProductBySlug } from "../../services/productApi";
import RelatedProduct from "../../pages/home/RelatedProduct";
import { useCartActions } from "../../hooks/useCartActions";
import ReviewTab from "../../pages/Review/ReviewTab";
import useCombosEnabled, { formatINR } from "../../hooks/useCombosEnabled";
import usePageMeta from "../../hooks/usePageMeta";
import { track } from "../../marketing/api";
import { isOutOfStock, getStockQty } from "../../utils/stock";

/* ── color util ── */
const COLOR_MAP = {
  red:"#EF4444",blue:"#3B82F6",green:"#10B981",yellow:"#FBBF24",orange:"#F97316",
  purple:"#A855F7",pink:"#EC4899",black:"#1a1a1a",white:"#FFFFFF",gray:"#9CA3AF",
  grey:"#9CA3AF",brown:"#92400E",beige:"#F5F5DC",navy:"#1E3A8A",teal:"#14B8A6",
  indigo:"#6366F1",violet:"#8B5CF6",gold:"#EAB308",maroon:"#7F1D1D",coral:"#FB923C",
  peach:"#FFDAB9",lavender:"#E9D5FF",mint:"#A7F3D0",nude:"#E3BC9A",mustard:"#CA8A04",
  rust:"#B7410E",champagne:"#F7E7CE",cream:"#FFFDD0",charcoal:"#374151",
  olive:"#65A30D",burgundy:"#800020",crimson:"#DC143C",transparent:"transparent",
  // Common cosmetics shade names
  rosewood:"#9E4F55",terracotta:"#B65A3C",berry:"#8A2252","classic red":"#B11226",
  mauve:"#A9718A",plum:"#5B1F45",wine:"#6D1F33",rose:"#C94F72",ivory:"#F4E3CF",
  sand:"#D9B38C",honey:"#C68E5B",caramel:"#A96B3F",mocha:"#6F4632",
};
const toHex = (n) => COLOR_MAP[n?.toLowerCase().trim()] || null;

/* ── Stars ── */
function Stars({ v = 0, size = 13 }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={
            i <= Math.round(v)
              ? "fill-secondary-500 text-secondary-500"
              : "text-border-strong"
          }
          strokeWidth={1.6}
        />
      ))}
    </span>
  );
}

/* ── Collapsible section ── */
function Collapse({ title, open, onToggle, children }) {
  return (
    <div className="border-b border-border last:border-0">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 sm:px-6 py-4 text-left group"
      >
        <span className="font-sans text-sm sm:text-[15px] font-semibold text-brand-text group-hover:text-primary-600 transition-colors">{title}</span>
        {open ? <ChevronUp size={16} className="text-text-muted" /> : <ChevronDown size={16} className="text-text-muted" />}
      </button>
      {open && <div className="px-5 sm:px-6 pb-5">{children}</div>}
    </div>
  );
}

/* ════════════════════════════════════════ MAIN ════════════════════════════════════════ */
export default function ProductDetails() {
  const { enabled: reviewsEnabled } = useStoreModule("reviews");
  const { slug }    = useParams();
  const navigate    = useNavigate();

  const [mainImg,     setMainImg]     = useState(null);
  const [variant,     setVariant]     = useState(null);
  const [color,       setColor]       = useState(null);
  const [reviewsList, setReviewsList] = useState([]);
  const [qty]                         = useState(1);
  const [wished,      setWished]      = useState(false);
  const [section,     setSection]     = useState("desc");
  const [toastMsg,    setToastMsg]    = useState("");

  const { addToCart } = useCartActions();
  const { user } = useAuth();
  const combosOn = useCombosEnabled();

  const { data, isLoading, error } = useQuery({
    queryKey: ["product", slug],
    queryFn:  () => getProductBySlug(slug),
    enabled:  !!slug,
  });
  const product = data?.product;

  useEffect(() => {
    const syncWishlist = () => {
      setWished(product?._id ? isProductInWishlist(product._id) : false);
    };
    syncWishlist();
    window.addEventListener("wishlistUpdated", syncWishlist);
    return () => window.removeEventListener("wishlistUpdated", syncWishlist);
  }, [product?._id]);

  /* remember it for the "Recently viewed" rail on the home page */
  useEffect(() => {
    if (product?._id) rememberViewed(product);
  }, [product]);

  /* auto-hide toast */
  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(""), 3000);
    return () => clearTimeout(t);
  }, [toastMsg]);

  /* SEO: title, description, og:image and Product JSON-LD */
  const seoImage = (variant?.images?.[0]) || product?.pimages?.[0];
  const seoPrice = variant?.price ?? product?.variants?.[0]?.price;
  const seoDescription = (product?.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);
  const seoInStock = product ? !isOutOfStock(product, variant || product?.variants?.[0]) : true;
  usePageMeta({
    title: product ? `${product.name} | Celora` : undefined,
    description: product ? seoDescription || `Buy ${product.name} online at Celora.` : undefined,
    canonical: product ? `/product/${slug}` : undefined,
    image: seoImage,
    jsonLd: product
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.name,
          image: product.pimages || undefined,
          description: seoDescription || undefined,
          sku: product.productCode || undefined,
          brand: typeof product.brand === "string" && product.brand ? { "@type": "Brand", name: product.brand } : undefined,
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: seoPrice != null ? String(seoPrice) : undefined,
            availability: seoInStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            url: typeof window !== "undefined" ? window.location.href : undefined,
          },
        }
      : undefined,
  });

  /* init state on product load */
  useEffect(() => {
    if (!product) {
      setVariant(null);
      setColor(null);
      setMainImg(null);
      setReviewsList([]);
      return;
    }
    const firstVariant = Array.isArray(product.variants) ? (product.variants[0] || null) : (product.variants || null);
    setVariant(firstVariant);
    const firstColor = Array.isArray(firstVariant?.color) ? (firstVariant.color[0] ?? null) : (firstVariant?.color || null);
    setColor(firstColor);
    const initialImg =
      (Array.isArray(firstVariant?.images) && firstVariant.images[0]) ||
      (Array.isArray(product.pimages) && product.pimages[0]) ||
      (Array.isArray(product.image) && product.image[0]) ||
      product.pimage ||
      null;
    setMainImg(initialImg);
    setReviewsList(Array.isArray(product.reviews) ? product.reviews : []);
  }, [product]);

  /* Meta Pixel ViewContent (no-op unless marketing is enabled) */
  useEffect(() => {
    if (!product?._id) return;
    track("ViewContent", {
      content_ids: [String(product._id)],
      content_type: "product_group",
      content_name: product.name,
      value: Number(product.variants?.[0]?.price) || 0,
      currency: "INR",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?._id]);

  const handleVariantChange = (v) => {
    setVariant(v);
    const firstColor = v.color?.[0] || null;
    setColor(firstColor);
    if (v.images?.length > 0) {
      setMainImg(v.images[0]);
    }
  };

  const handleColorChange = (c, variantObj = variant) => {
    setColor(c);
    // If variant has specific image gallery for this color/variant, switch to it
    if (variantObj?.images?.length > 0) {
      setMainImg(variantObj.images[0]);
    }
  };

  /* ── loading / error ── */
  if (isLoading) return (
    <div className="min-h-screen bg-brand-bg py-8">
      <div className="celora-container grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
        <div className="aspect-square rounded-2xl bg-surface-muted/70 animate-pulse" />
        <div className="space-y-4 pt-2">
          <div className="h-4 w-28 rounded bg-surface-muted animate-pulse" />
          <div className="h-9 w-3/4 rounded bg-surface-muted animate-pulse" />
          <div className="h-7 w-1/3 rounded bg-surface-muted animate-pulse" />
          <div className="h-12 w-full rounded-xl bg-surface-muted animate-pulse mt-6" />
        </div>
      </div>
    </div>
  );
  if (error || !product) return (
    <div className="min-h-[70vh] flex items-center justify-center bg-brand-bg px-4">
      <div className="celora-card p-8 text-center max-w-sm w-full">
        <p className="font-serif text-2xl font-medium text-brand-text mb-2">Product not found</p>
        <p className="text-sm text-text-secondary mb-6">This product may have been moved or removed from the catalog.</p>
        <button onClick={() => navigate("/")} className="celora-btn-primary inline-flex items-center gap-2 text-xs uppercase tracking-wider">
          <ArrowLeft size={14} /> Back to Home
        </button>
      </div>
    </div>
  );

  const { name, category, description, variants, pimages, rating, reviewCount, productCode, tags, additionalInfo } = product;
  const displayReviewCount = reviewsList.length || reviewCount || 0;

  const price = variant?.price    ?? 0;
  const mrp   = variant?.realPrice ?? 0;
  const disc  = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  const comboItems = Array.isArray(product.comboItems) ? product.comboItems.filter((ci) => ci?.product) : [];
  const showCombo = combosOn && product.isCombo && comboItems.length > 0;
  const comboRegular = Number(product.comboRegularTotal) || 0;
  const comboSave = comboRegular > price ? comboRegular - price : 0;
  const comboSavePct = comboSave > 0 ? Math.round((comboSave / comboRegular) * 100) : 0;
  const outOfStockItems = comboItems.filter((ci) => ci.product.inStock === false);

  const soldOut = isOutOfStock(product, variant);
  const stockLeft = getStockQty(product, variant);

  const resolvedCardImage =
    mainImg ||
    (Array.isArray(pimages) && pimages[0]) ||
    (Array.isArray(product.image) && product.image[0]) ||
    product.pimage ||
    "";

  const doAdd = async () => {
    if (soldOut) return;
    // Shade is only required when the variant has shades (perfume, skincare and similar have none)
    if (!variant || (variant.color?.length > 0 && !color)) {
      toast.error("Please select a shade.");
      return;
    }
    const shade = color || "default";
    const r = await addToCart(
      { _id: product._id, name, pimage: resolvedCardImage, variants: { price, size: variant.size, color: shade } },
      variant.size, shade, qty
    );
    if (r?.success) setToastMsg("Added to cart!");
    else toast.error(r?.error || "Could not add to cart.");
  };

  const doBuy = async () => {
    if (soldOut) return;
    // Shade is only required when the variant has shades (perfume, skincare and similar have none)
    if (!variant || (variant.color?.length > 0 && !color)) {
      toast.error("Please select a shade.");
      return;
    }
    const shade = color || "default";
    const r = await addToCart(
      { _id: product._id, name, pimage: resolvedCardImage, variants: { price, size: variant.size, color: shade } },
      variant.size, shade, qty
    );
    if (r?.success) navigate("/cart");
    else toast.error(r?.error || "Could not add to cart.");
  };

  /* ═══════════════ RENDER ═══════════════ */
  return (
    <div className="min-h-screen bg-brand-bg">

      {/* ═══ Breadcrumb ═══ */}
      <div className="bg-surface/70 border-b border-border">
        <div className="celora-container py-3.5">
          <nav className="flex items-center gap-2 text-xs font-medium text-text-muted">
            <span className="hover:text-primary-600 cursor-pointer transition-colors" onClick={() => navigate("/")}>Home</span>
            <ChevronRight size={13} className="text-border-strong shrink-0" />
            <span
              className="hover:text-primary-600 cursor-pointer transition-colors"
              onClick={() => category?.slug && navigate(`/${category.slug}`)}
            >
              {category?.name}
            </span>
            <ChevronRight size={13} className="text-border-strong shrink-0" />
            <span className="text-brand-text truncate max-w-[170px] sm:max-w-none">{name}</span>
          </nav>
        </div>
      </div>

      {/* ═══ Main Grid ═══ */}
      <div className="celora-container py-6 sm:py-8 lg:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 lg:gap-12 xl:gap-16">

          {/* ══ LEFT — image panel & Trust Info ══ */}
          <div className="flex flex-col gap-6 lg:sticky lg:top-32 h-max">
            
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              {/* Thumbnails column */}
              <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto scrollbar-hide sm:w-20 sm:max-h-[480px] order-2 sm:order-1 pb-1 sm:pb-0">
                {pimages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setMainImg(img)}
                    className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-xl border overflow-hidden p-1.5 transition-all duration-200 ${
                      mainImg === img
                        ? "border-primary-600 ring-2 ring-primary-100 bg-surface"
                        : "border-border hover:border-border-strong bg-surface-muted/50"
                    }`}
                  >
                    <img src={img} alt={`${name} - view ${i + 1}`} width="80" height="80" loading="lazy" decoding="async" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>

              {/* Main image */}
              <div className="relative flex-1 aspect-square w-full sm:max-h-[520px] celora-card overflow-hidden group order-1 sm:order-2 bg-surface">
                {disc > 0 && (
                  <div className="absolute top-4 left-4 bg-primary-600 text-white text-[11px] font-semibold px-3 py-1 rounded-md z-10 uppercase tracking-wider shadow-xs">
                    {disc}% Off
                  </div>
                )}
                <button
                  onClick={async () => setWished(await toggleWishlistHelper(product, !!user))}
                  aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
                  aria-pressed={wished}
                  className={`absolute top-4 right-4 z-10 w-10 h-10 rounded-full backdrop-blur-sm flex items-center justify-center border transition-colors ${
                    wished
                      ? "bg-primary-50 border-primary-200 text-primary-600"
                      : "bg-surface/90 border-border text-text-muted hover:text-primary-600 hover:border-primary-200"
                  }`}
                >
                  <Heart size={18} className={wished ? "fill-primary-600 text-primary-600" : ""} strokeWidth={1.8} />
                </button>
                {/* Soft blurred copy of the photo fills the frame, so any image shape (wide, tall, screenshot) sits neatly inside the card */}
                <img src={mainImg} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-40 blur-2xl" loading="lazy" decoding="async" />
                <img
                  src={mainImg}
                  alt={name}
                  width="520"
                  height="520"
                  className="relative h-full w-full object-contain p-4 sm:p-6 transition-transform duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>

            <div className="hidden lg:flex flex-col gap-6 bg-surface-muted/55 rounded-2xl p-6 border border-border">
              <div className="grid grid-cols-3 gap-4">
                {[
                  { Icon: Truck, label: "Delivery", sub: "Across India" },
                  { Icon: RotateCcw, label: "Returns", sub: "See our policy" },
                  { Icon: ShieldCheck, label: "Secure Payment", sub: "At checkout" },
                ].map(({ Icon, label, sub }) => (
                  <div key={label} className="flex flex-col items-center gap-2.5 group text-center">
                    <div className="w-11 h-11 rounded-xl bg-surface border border-border flex items-center justify-center group-hover:bg-primary-600 group-hover:border-primary-600 transition-colors">
                      <Icon size={20} strokeWidth={1.7} className="text-primary-600 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-brand-text">{label}</p>
                      <p className="text-[11px] text-text-muted mt-0.5">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              {tags?.length > 0 && (
                <div className="pt-5 border-t border-border/80 flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <span key={t} className="text-[11px] bg-surface text-text-secondary px-3 py-1 rounded-full font-medium border border-border lowercase">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ══ RIGHT — details panel ══ */}
          <div className="flex flex-col gap-6">

            {/* Title + rating + SKU */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <p className="celora-eyebrow">{category?.name}</p>
                {productCode && (
                  <span className="text-[11px] text-text-muted font-medium uppercase tracking-wider">
                    SKU: {productCode}
                  </span>
                )}
              </div>
              {combosOn && product.isCombo && (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-surface-plum px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                  <Tag size={11} aria-hidden="true" /> Combo
                </span>
              )}
              <h1 className="font-serif text-2xl sm:text-3xl lg:text-[2.15rem] font-medium text-brand-text leading-[1.15]">{name}</h1>

              {reviewCount > 0 && (
                <div className="flex flex-wrap items-center gap-3 pt-0.5">
                  <div className="flex items-center gap-2 bg-surface border border-border px-3 py-1 rounded-full">
                    <Stars v={parseFloat(rating) || 0} size={13} />
                    <span className="text-xs font-semibold text-brand-text">{parseFloat(rating || 0).toFixed(1)}</span>
                  </div>
                  <span className="text-xs text-text-secondary">
                    {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
                  </span>
                </div>
              )}
            </div>

            {/* Price */}
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-primary-100 bg-primary-50/40 p-4">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-bold text-brand-text tabular-nums">₹{price.toLocaleString("en-IN")}</span>
                {mrp > price && (
                  <>
                    <span className="text-base text-text-muted line-through tabular-nums">₹{mrp.toLocaleString("en-IN")}</span>
                    <span className="text-xs font-bold uppercase tracking-wider bg-success-bg text-success-text border border-success-border px-2.5 py-0.5 rounded-full">{disc}% Off</span>
                  </>
                )}
              </div>
              <span className="text-xs text-text-muted w-full">
                Inclusive of all taxes {mrp > price ? `· You save ₹${(mrp - price).toLocaleString("en-IN")}` : ""}
              </span>
            </div>

            {/* Combo contents */}
            {showCombo && (
              <section aria-labelledby="combo-contents" className="celora-card bg-surface-muted/45 p-4 sm:p-5">
                <h2 id="combo-contents" className="font-serif text-lg font-medium text-brand-text">What&apos;s in this combo</h2>
                <ul className="mt-3 divide-y divide-border">
                  {comboItems.map((ci, i) => {
                    const p = ci.product;
                    const qtyN = Number(ci.quantity) || 1;
                    const img = Array.isArray(p.image) ? p.image[0] : p.image;
                    return (
                      <li key={p._id || i} className="flex items-center gap-3 py-2.5">
                        <Link to={productPath(p)} className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-surface">
                          {img && <img src={img} alt={p.name} className="h-full w-full object-contain p-1" loading="lazy" decoding="async" />}
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link to={productPath(p)} className="line-clamp-2 text-sm font-medium text-brand-text hover:text-primary-600 transition-colors">
                            {p.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-text-secondary">
                            {(ci.variantSize || p.size) && <span>{ci.variantSize || p.size} · </span>}
                            <span className="font-semibold text-brand-text">× {qtyN}</span>
                            {p.inStock === false && <span className="ml-2 font-semibold text-danger-text">Out of stock</span>}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-brand-text tabular-nums">{formatINR(p.price)}</span>
                      </li>
                    );
                  })}
                </ul>

                <dl className="mt-3 space-y-1.5 border-t border-border pt-3 text-sm">
                  {comboRegular > 0 && (
                    <div className="flex justify-between text-text-secondary">
                      <dt>Regular price</dt>
                      <dd className="line-through tabular-nums">{formatINR(comboRegular)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-brand-text">
                    <dt>Combo price</dt>
                    <dd className="text-base tabular-nums">{formatINR(price)}</dd>
                  </div>
                </dl>

                {comboSave > 0 && (
                  <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-success-bg border border-success-border px-3.5 py-1 text-xs font-semibold text-success-text">
                    <Tag size={12} aria-hidden="true" /> You save {formatINR(comboSave)} ({comboSavePct}%)
                  </p>
                )}

                {outOfStockItems.length > 0 && (
                  <p role="status" className="mt-3 text-xs font-medium text-danger-text">
                    Currently unavailable: {outOfStockItems.map((ci) => ci.product.name).join(", ")} is out of stock.
                  </p>
                )}
              </section>
            )}

            {/* Size selector */}
            {variants?.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
                    Size / Volume
                    {variant?.size && <span className="font-medium normal-case tracking-normal text-primary-700 ml-1.5">— {variant.size}</span>}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {variants.map((v, i) => (
                    <button
                      key={i}
                      onClick={() => handleVariantChange(v)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${
                        variant?.size === v.size
                          ? "border-primary-600 bg-primary-50 text-primary-700"
                          : "border-border bg-surface text-text-secondary hover:border-border-strong hover:text-brand-text"
                      }`}
                    >
                      {v.size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Shade / Color selector */}
            {variant?.color?.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Shade / Color</span>
                  <span className="text-sm text-primary-700 font-medium">{color}</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {variant.color.map((c, i) => {
                    const hex = toHex(c);
                    const sel = color === c;
                    return (
                      <button
                        key={i}
                        title={c}
                        aria-label={`Select shade ${c}`}
                        onClick={() => handleColorChange(c, variant)}
                        className={`relative w-10 h-10 rounded-full border-2 p-0.5 transition-transform ${
                          sel ? "border-primary-600 scale-105" : "border-transparent hover:border-border-strong"
                        }`}
                      >
                        <span className="block w-full h-full rounded-full border border-black/10" style={{ background: hex || "#d1d5db" }} />
                        {sel && (
                          <CheckCircle2 size={14} className="absolute -bottom-0.5 -right-0.5 text-primary-600 fill-surface rounded-full" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {soldOut && (
              <p role="status" className="text-sm font-semibold text-danger-text">Out of stock</p>
            )}
            {!soldOut && stockLeft !== null && stockLeft > 0 && stockLeft <= 5 && (
              <p className="text-sm font-medium text-warning-text">Only {stockLeft} left in stock</p>
            )}

            {/* CTAs */}
            <div className="flex gap-3 pt-1">
              <button
                onClick={doAdd}
                disabled={soldOut}
                className="flex-1 celora-btn-primary py-3.5 text-sm font-bold"
              >
                <ShoppingBag size={17} strokeWidth={2} /> {soldOut ? "Out of stock" : "Add to Bag"}
              </button>
              <button
                onClick={doBuy}
                disabled={soldOut}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-surface-plum px-5 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-accent-600 disabled:opacity-50"
              >
                <Zap size={16} strokeWidth={2} /> Buy Now
              </button>
            </div>
            <GrowthSlot name="productPage.afterActions" product={product} variant={variant} soldOut={soldOut} />
            <GrowthSlot name="productPage.seo" product={product} variant={variant} />

            {/* Mobile Trust Badges & Tags */}
            <div className="lg:hidden flex flex-col gap-5">
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { Icon: Truck, label: "Delivery", sub: "Across India" },
                  { Icon: RotateCcw, label: "Returns", sub: "See our policy" },
                  { Icon: ShieldCheck, label: "Secure Pay", sub: "At checkout" },
                ].map(({ Icon, label, sub }) => (
                  <div key={label} className="flex flex-col items-center gap-1.5 bg-surface border border-border rounded-xl py-3 px-2 text-center">
                    <Icon size={17} strokeWidth={1.7} className="text-primary-600" />
                    <p className="text-[11px] font-semibold text-brand-text leading-tight">{label}</p>
                    <p className="text-[10px] text-text-muted">{sub}</p>
                  </div>
                ))}
              </div>
              {tags?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <span key={t} className="text-[11px] bg-surface border border-border text-text-secondary px-3 py-1 rounded-full font-medium lowercase">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ═══ Info Accordions ═══ */}
        <div className="mt-10 celora-card overflow-hidden">
          <Collapse
            title="Product Description"
            open={section === "desc"}
            onToggle={() => setSection((s) => (s === "desc" ? null : "desc"))}
          >
            <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
          </Collapse>

          <Collapse
            title="Specifications"
            open={section === "specs"}
            onToggle={() => setSection((s) => (s === "specs" ? null : "specs"))}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody>
                  {(() => {
                    const specEntries = [];
                    if (product.specifications && Object.keys(product.specifications).length > 0) {
                      Object.entries(product.specifications).forEach(([k, v]) => {
                        if (v) specEntries.push([k, v]);
                      });
                    }
                    if (additionalInfo && Object.keys(additionalInfo).length > 0) {
                      if (additionalInfo.skinType) specEntries.push(["Skin Type", additionalInfo.skinType]);
                      if (additionalInfo.shelfLife) specEntries.push(["Shelf Life", `${additionalInfo.shelfLife} Months`]);
                      if (additionalInfo.usageInstructions) specEntries.push(["Usage", additionalInfo.usageInstructions]);
                      Object.entries(additionalInfo).forEach(([k, v]) => {
                        if (!["skinType", "shelfLife", "usageInstructions"].includes(k) && typeof v !== "object" && v) {
                          const formattedKey = k.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());
                          specEntries.push([formattedKey, String(v)]);
                        }
                      });
                    }
                    if (specEntries.length === 0) {
                      specEntries.push(["Product Code", productCode || "N/A"]);
                      specEntries.push(["Category", category?.name || "General"]);
                      if (product.weight) specEntries.push(["Weight", `${product.weight} kg`]);
                    }
                    return specEntries.map(([k, v]) => (
                      <tr key={k} className="border-b border-border/70 last:border-0">
                        <td className="py-3 pr-6 text-text-muted w-2/5 font-medium align-top">{k}</td>
                        <td className="py-3 text-brand-text font-medium">{v}</td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </Collapse>

          <GrowthSlot name="productPage.beforeReviews" product={product} />
          {reviewsEnabled && (
            <Collapse
              title={`Customer Reviews ${displayReviewCount ? `(${displayReviewCount})` : ""}`}
              open={section === "reviews"}
              onToggle={() => setSection((s) => (s === "reviews" ? null : "reviews"))}
            >
              <ReviewTab
                productId={product._id}
                reviews={reviewsList}
                setReviews={setReviewsList}
              />
            </Collapse>
          )}
        </div>

        {/* ═══ Related Products ═══ */}
        <div className="mt-10 pt-8 border-t border-border">
          <RelatedProduct categorySlug={category?.slug} />
        </div>
      </div>

      {/* ═══ Mobile sticky CTA ═══ */}
      <div className="lg:hidden fixed bottom-[calc(60px+max(8px,env(safe-area-inset-bottom)))] md:bottom-0 inset-x-0 z-[70] flex gap-2 px-3 py-2 border-t border-border bg-surface/95 backdrop-blur-md shadow-[0_-6px_20px_rgba(42,26,36,0.08)]">
        <button
          onClick={doAdd}
          disabled={soldOut}
          className="flex-1 celora-btn-secondary py-3 text-xs uppercase tracking-wider"
        >
          <ShoppingBag size={15} strokeWidth={1.8} /> {soldOut ? "Out of stock" : "Add to Bag"}
        </button>
        <button
          onClick={doBuy}
          disabled={soldOut}
          className="flex-1 celora-btn-primary py-3 text-xs uppercase tracking-wider"
        >
          <Zap size={14} /> Buy Now
        </button>
      </div>

      {/* ═══ Toast ═══ */}
      {toastMsg && (
        <div className="fixed bottom-36 md:bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-surface-plum text-white px-5 py-3 rounded-full shadow-xl border border-secondary-400/25 text-sm font-medium whitespace-nowrap">
          <CheckCircle2 className="text-secondary-400" size={16} />
          {toastMsg}
          <button onClick={() => navigate("/cart")} className="ml-1 inline-flex items-center gap-1 font-semibold text-secondary-300 hover:text-white transition-colors">
            View Bag <ArrowRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
