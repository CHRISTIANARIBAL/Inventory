import { isLow } from "../config";

export const normalize = (s) => String(s ?? "").trim().toLowerCase();

/**
 * @param {object[]} products
 * @param {{category?: number|null, supplier?: string|null, q?: string, low?: boolean}} filters
 */
export function filterProducts(products, { category = null, supplier = null, q = "", low = false } = {}) {
  const query = normalize(q);
  const sup = supplier ? normalize(supplier) : null;
  return products.filter((p) => {
    if (category && p.product_category !== category) return false;
    if (sup && normalize(p.product_supplier) !== sup) return false;
    if (low && !isLow(p)) return false;
    if (query) {
      const haystack = `${p.product_name}\n${p.product_description}\n${p.product_supplier}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}
