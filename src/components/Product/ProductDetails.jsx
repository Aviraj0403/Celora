import React, { useState, useEffect } from "react";
import { productPath } from "../../utils/productPath";
import GrowthSlot from "../../growth/GrowthSlot";
import useStoreModule from "../../hooks/useStoreModule";
import { Heart, Minus, Plus, Star } from "lucide-react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getProductBySlug } from "../../services/productApi";
import RelatedProduct from "../../pages/home/RelatedProduct";
import { useCartActions } from "../../hooks/useCartActions";
import ReviewTab from "../../pages/Review/ReviewTab";
import useCombosEnabled, { formatINR } from "../../hooks/useCombosEnabled";
import usePageMeta from "../../hooks/usePageMeta";
import { track } from "../../marketing/api";
import { isOutOfStock, getStockQty } from "../../utils/stock";
import { useAuth } from "../../context/AuthContext";
import { toggleWishlistHelper, isProductInWishlist } from "../../utils/wishlistHelper";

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
  mauve:"#A9718A",cherry:"#9B111E",plum:"#5B1F45",wine:"#6D1F33",rose:"#C94F72",ivory:"#F4E3CF",
  sand:"#D9B38C",honey:"#C68E5B",caramel:"#A96B3F",mocha:"#6F4632",
};
const toHex = (n) => COLOR_MAP[n?.toLowerCase().trim()] || null;

/* ── Collapsible section ── */
function Collapse({ title, open, onToggle, children }) {
  return (
    <div className="border-b border-brand-text/10">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 text-left">
        <span className="text-sm font-medium uppercase tracking-[0.08em]">{title}</span>
        {open ? <Minus size={16} strokeWidth={1.5} /> : <Plus size={16} strokeWidth={1.5} />}
      </button>
      {open && <div className="pb-5">{children}</div>}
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
    if (product?._id) setWished(isProductInWishlist(product._id));
  }, [product?._id]);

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
    if (product?.pimages?.length && product?.variants?.length) {
      setVariant(product.variants[0]);
      setColor(product.variants[0]?.color?.[0] ?? null);
      const initialImg = product.variants[0]?.images?.length ? product.variants[0].images[0] : product.pimages[0];
      setMainImg(initialImg);
    }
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
    <div className="shell grid gap-6 py-6 lg:grid-cols-2" aria-busy="true">
      <div className="aspect-[4/5] animate-pulse bg-primary-50" />
      <div className="space-y-4"><div className="h-9 w-2/3 animate-pulse bg-primary-50" /><div className="h-6 w-1/3 animate-pulse bg-primary-50" /></div>
    </div>
  );
  if (error || !product) return (
    <div className="shell grid min-h-[60vh] place-content-center justify-items-center text-center">
      <h1 className="title">We could not find that product</h1>
      <Link to="/new-products" className="text-link">See what is new</Link>
    </div>
  );

  const { name, category, description, variants, pimages, rating, reviewCount, productCode, additionalInfo, reviews } = product;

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

  const doAdd = async () => {
    if (soldOut) return;
    // Shade is only required when the variant has shades (perfume, skincare and similar have none)
    if (!variant || (variant.color?.length > 0 && !color)) return alert("Please select a shade.");
    const shade = color || "default";
    const r = await addToCart(
      { _id: product._id, name, pimage: pimages[0], variants: { price, size: variant.size, color: shade } },
      variant.size, shade, qty
    );
    if (r.success) setToastMsg("Added to your bag");
    else alert("Could not add this to your bag.");
  };

  const doBuy = async () => {
    if (soldOut) return;
    // Shade is only required when the variant has shades (perfume, skincare and similar have none)
    if (!variant || (variant.color?.length > 0 && !color)) return alert("Please select a shade.");
    const shade = color || "default";
    const r = await addToCart(
      { _id: product._id, name, pimage: pimages[0], variants: { price, size: variant.size, color: shade } },
      variant.size, shade, qty
    );
    if (r.success) navigate("/cart");
  };

  /* ═══════════════ RENDER ═══════════════ */
  const images = pimages || [];
  const specs = [];
  Object.entries(product.specifications || {}).forEach(([k, v]) => v && specs.push([k, String(v)]));
  Object.entries(additionalInfo || {}).forEach(([k, v]) => {
    if (!v || typeof v === "object") return;
    const label = k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
    specs.push([label, k === "shelfLife" ? `${v} months` : String(v)]);
  });
  if (productCode) specs.push(["Product code", productCode]);
  if (product.weight) specs.push(["Weight", `${product.weight} kg`]);
  const toggle = (key) => () => setSection((current) => (current === key ? null : key));
  const optionClass = (selected) =>
    `min-h-11 min-w-16 cursor-pointer border px-4 text-sm transition-colors ${selected ? "border-accent bg-accent text-white" : "border-brand-text/20 hover:border-accent"}`;

  return (
    <div className="bg-brand-bg pb-20 lg:pb-0">
      <nav aria-label="Breadcrumb" className="shell flex items-center gap-2 py-3 text-xs text-brand-text/55">
        <Link to="/" className="py-1">Home</Link>
        {category?.slug && (<><span aria-hidden="true">/</span><Link to={`/${category.slug}`} className="py-1">{category.name}</Link></>)}
        <span aria-hidden="true">/</span>
        <span className="truncate text-brand-text">{name}</span>
      </nav>

      <div className="shell grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
        <div className="-mx-5 md:mx-0 lg:sticky lg:top-24 lg:self-start">
          <div className="relative aspect-[4/5] overflow-hidden bg-primary-50">
            <img src={mainImg || images[0]} alt={name} width="800" height="1000" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={async () => setWished(await toggleWishlistHelper(product, !!user))}
              className="absolute right-3 top-3 grid size-11 cursor-pointer place-items-center rounded-full bg-white/90"
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={wished}
            >
              <Heart size={19} strokeWidth={1.5} className={wished ? "fill-primary-600 text-primary-600" : ""} />
            </button>
          </div>
          {images.length > 1 && (
            <div className="scrollbar-hide mt-2 flex gap-2 overflow-x-auto px-5 md:px-0">
              {images.map((img, i) => (
                <button key={img} type="button" onClick={() => setMainImg(img)} aria-label={`Show photo ${i + 1}`} aria-pressed={mainImg === img}
                  className={`h-20 w-16 shrink-0 cursor-pointer overflow-hidden border ${mainImg === img ? "border-accent" : "border-transparent"}`}>
                  <img src={img} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0">
          {category?.name && <p className="eyebrow">{category.name}{combosOn && product.isCombo ? " · Combo" : ""}</p>}
          <h1 className="mt-2 text-[2rem] leading-tight lg:text-[2.75rem]">{name}</h1>
          {reviewCount > 0 && (
            <button type="button" onClick={() => setSection("reviews")} className="mt-1 flex min-h-9 cursor-pointer items-center gap-1.5 text-sm text-brand-text/65">
              <Star size={15} className="fill-secondary-600 text-secondary-600" aria-hidden="true" />
              {parseFloat(rating || 0).toFixed(1)} · {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
            </button>
          )}

          <p className="mt-3 flex flex-wrap items-baseline gap-x-3">
            <span className="text-2xl font-medium">{formatINR(price)}</span>
            {mrp > price && (
              <>
                <span className="text-sm text-brand-text/45 line-through">{formatINR(mrp)}</span>
                <span className="text-sm text-primary-700">{disc}% off</span>
              </>
            )}
          </p>
          <p className="mt-1 text-xs text-brand-text/50">Inclusive of all taxes</p>

          {variant?.color?.length > 0 && (
            <fieldset className="mt-6 border-t border-brand-text/10 pt-5">
              <legend className="sr-only">Shade</legend>
              <p className="text-sm">Shade: <span className="text-brand-text/65">{color}</span></p>
              <div className="mt-3 flex flex-wrap gap-2">
                {variant.color.map((c) => (
                  <button key={c} type="button" title={c} aria-label={c} aria-pressed={color === c} onClick={() => handleColorChange(c, variant)}
                    className={`grid size-11 cursor-pointer place-items-center rounded-full border ${color === c ? "border-accent" : "border-transparent"}`}>
                    <span className="size-8 rounded-full border border-black/15" style={{ background: toHex(c) || "#d9d2d4" }} />
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {variants?.length > 0 && (
            <fieldset className="mt-6 border-t border-brand-text/10 pt-5">
              <legend className="sr-only">Size</legend>
              <p className="text-sm">Size</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button key={v.size} type="button" aria-pressed={variant?.size === v.size} onClick={() => handleVariantChange(v)} className={optionClass(variant?.size === v.size)}>
                    {v.size}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {showCombo && (
            <section aria-labelledby="combo-contents" className="mt-6 border-t border-brand-text/10 pt-5">
              <h2 id="combo-contents" className="text-xl">What&apos;s in this combo</h2>
              <ul className="mt-2 divide-y divide-brand-text/10">
                {comboItems.map((ci, i) => {
                  const p = ci.product;
                  const img = Array.isArray(p.image) ? p.image[0] : p.image;
                  return (
                    <li key={p._id || i} className="flex items-center gap-3 py-3">
                      <Link to={productPath(p)} className="size-14 shrink-0 overflow-hidden bg-primary-50">
                        {img && <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />}
                      </Link>
                      <div className="min-w-0 flex-1 text-sm">
                        <Link to={productPath(p)} className="line-clamp-2">{p.name}</Link>
                        <p className="text-xs text-brand-text/55">
                          {(ci.variantSize || p.size) ? `${ci.variantSize || p.size} · ` : ""}× {Number(ci.quantity) || 1}
                          {p.inStock === false && <span className="ml-2 text-rose-700">Out of stock</span>}
                        </p>
                      </div>
                      <span className="text-sm">{formatINR(p.price)}</span>
                    </li>
                  );
                })}
              </ul>
              {comboSave > 0 && <p className="mt-2 text-sm text-primary-700">Bought separately {formatINR(comboRegular)}. You save {formatINR(comboSave)} ({comboSavePct}%).</p>}
              {outOfStockItems.length > 0 && <p role="status" className="mt-2 text-sm text-rose-700">Unavailable right now: {outOfStockItems.map((ci) => ci.product.name).join(", ")}.</p>}
            </section>
          )}

          {!soldOut && stockLeft !== null && stockLeft > 0 && stockLeft <= 5 && <p className="mt-5 text-sm text-amber-800">Only {stockLeft} left</p>}

          <div className="mt-6 hidden gap-3 lg:flex">
            <button type="button" onClick={doAdd} disabled={soldOut} className="btn btn-solid flex-1 disabled:opacity-50">{soldOut ? "Sold out" : "Add to bag"}</button>
            <button type="button" onClick={doBuy} disabled={soldOut} className="btn btn-line flex-1 disabled:opacity-50">Buy now</button>
          </div>
          <GrowthSlot name="productPage.afterActions" product={product} variant={variant} soldOut={soldOut} />
          <GrowthSlot name="productPage.seo" product={product} variant={variant} />

          <div className="mt-6 border-t border-brand-text/10">
            <Collapse title="Description" open={section === "desc"} onToggle={toggle("desc")}>
              <p className="whitespace-pre-line text-sm leading-7 text-brand-text/70">{description}</p>
            </Collapse>
            {specs.length > 0 && (
              <Collapse title="Details" open={section === "specs"} onToggle={toggle("specs")}>
                <dl className="divide-y divide-brand-text/10 text-sm">
                  {specs.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[40%_1fr] gap-3 py-2.5"><dt className="text-brand-text/55">{k}</dt><dd className="break-words">{v}</dd></div>
                  ))}
                </dl>
              </Collapse>
            )}
            <Collapse title="Delivery and returns" open={section === "ship"} onToggle={toggle("ship")}>
              <p className="text-sm leading-7 text-brand-text/70">
                We deliver across India. Charges are shown at checkout. Read our{" "}
                <Link to="/return-exchange-policy" className="underline underline-offset-4">returns and exchanges policy</Link>.
              </p>
            </Collapse>
            <GrowthSlot name="productPage.beforeReviews" product={product} />
            {reviewsEnabled && (
              <Collapse title={reviewCount ? `Reviews (${reviewCount})` : "Reviews"} open={section === "reviews"} onToggle={toggle("reviews")}>
                <ReviewTab productId={product._id} reviews={reviews} setReviews={(r) => { product.reviews = r; }} />
              </Collapse>
            )}
          </div>
        </div>
      </div>

      <div className="shell">
        <RelatedProduct categorySlug={category?.slug} excludeId={product._id} />
      </div>

      {/* Phone buy bar, above the bottom navigation */}
      <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 grid grid-cols-2 gap-2 border-t border-brand-text/10 bg-brand-bg p-2 md:bottom-0 lg:hidden">
        <button type="button" onClick={doBuy} disabled={soldOut} className="btn btn-line min-h-11 disabled:opacity-50">Buy now</button>
        <button type="button" onClick={doAdd} disabled={soldOut} className="btn btn-solid min-h-11 disabled:opacity-50">{soldOut ? "Sold out" : "Add to bag"}</button>
      </div>

      {toastMsg && (
        <div role="status" className="animate-fadeIn fixed bottom-36 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 whitespace-nowrap bg-brand-text px-5 py-3 text-sm text-white lg:bottom-6">
          {toastMsg}
          <button type="button" onClick={() => navigate("/cart")} className="cursor-pointer underline underline-offset-4">View bag</button>
        </div>
      )}
    </div>
  );
}
