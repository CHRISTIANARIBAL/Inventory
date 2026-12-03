/** Items at or below this quantity are "Low". Replace with a per-product
 *  reorder level once the backend has one. */
export const LOW_STOCK = 5;

export const CATEGORY_COLOR_COUNT = 10;

export function isLow(product) {
  return product.product_quantity <= LOW_STOCK;
}

const pesoWhole = new Intl.NumberFormat("en-PH", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const pesoCents = new Intl.NumberFormat("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatPeso(n) {
  const abs = Math.abs(n);
  const hasCents = Math.round(abs * 100) % 100 !== 0;
  const text = (hasCents ? pesoCents : pesoWhole).format(abs);
  return (n < 0 ? "-" : "") + "₱" + text;
}

export function marginPct(product) {
  const sell = product.product_selling_price;
  if (!sell) return null;
  return Math.round(((sell - product.product_purchase_price) / sell) * 100);
}

export function formatMargin(product) {
  const m = marginPct(product);
  return m === null ? "—" : `${m}%`;
}

export function categoryColorVar(index) {
  return `var(--cat-${index % CATEGORY_COLOR_COUNT})`;
}

/** Parse what a person typed in a price field ("4,200", " 18.50 "). */
export function parsePeso(text) {
  const cleaned = String(text ?? "").replace(/[₱,\s]/g, "");
  if (cleaned === "" || !/^\d*\.?\d+$/.test(cleaned)) return null; // no negatives
  return Number(cleaned);
}

/** Whole number, never below zero. */
export function clampQty(value) {
  const n = Math.trunc(Number(value));
  return Number.isFinite(n) && n > 0 ? n : 0;
}
