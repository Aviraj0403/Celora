// Products the shopper opened lately, kept on this device only (no account needed).
const KEY = "celora:recently-viewed";
const MAX = 8;

export function getRecentlyViewed() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list.filter((p) => p && p.id && p.name) : [];
  } catch {
    return [];
  }
}

export function rememberViewed(product) {
  if (!product?._id) return;
  const prices = (product.variants || []).map((v) => Number(v.price)).filter((n) => n > 0);
  const entry = {
    id: product._id,
    slug: product.slug,
    name: product.name,
    image: product.pimages?.[0] || "",
    price: prices.length ? Math.min(...prices) : 0,
  };
  try {
    const rest = getRecentlyViewed().filter((p) => p.id !== entry.id);
    localStorage.setItem(KEY, JSON.stringify([entry, ...rest].slice(0, MAX)));
  } catch { /* storage full or blocked: skip */ }
}
