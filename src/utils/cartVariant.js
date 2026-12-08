const NO_SHADE = new Set(["", "default", "standard", "n/a"]);

export const normText = (v) => String(v ?? "").trim().toLowerCase();

export const isNoShade = (v) => NO_SHADE.has(normText(v));

export const sameCartColor = (a, b) => {
  const na = normText(a);
  const nb = normText(b);
  if (na === nb) return true;
  return NO_SHADE.has(na) && NO_SHADE.has(nb);
};

export const sameCartLine = (item, productId, size, color) =>
  String(item?.id || item?.productId || "") === String(productId || "") &&
  normText(item?.size) === normText(size) &&
  sameCartColor(item?.color, color);

export const getActiveVariant = (product) =>
  Array.isArray(product?.variants) ? product.variants[0] : product?.variants;

export const getVariantSize = (variant) => variant?.size || "default";

export const getVariantColor = (variant) => {
  if (Array.isArray(variant?.color)) return variant.color[0] || "default";
  return variant?.color || "default";
};

export const getProductImage = (product) =>
  product?.pimage ||
  (Array.isArray(product?.pimages) ? product.pimages[0] : null) ||
  (Array.isArray(product?.image) ? product.image[0] : product?.image) ||
  product?.thumbnail ||
  "/placeholder-product.png";
