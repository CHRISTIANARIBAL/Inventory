import { normalize } from "./filters";

export const NO_SUPPLIER = "No supplier";

/** One row per supplier name (trimmed, case-insensitive). Blank names group last. */
export function summarizeSuppliers(products) {
  const groups = new Map();
  for (const p of products) {
    const key = normalize(p.product_supplier);
    if (!groups.has(key)) {
      groups.set(key, { name: key ? p.product_supplier.trim() : NO_SUPPLIER, productCount: 0, stockValue: 0 });
    }
    const g = groups.get(key);
    g.productCount += 1;
    g.stockValue += p.product_quantity * p.product_purchase_price;
  }
  const named = [...groups.entries()].filter(([k]) => k).map(([, g]) => g);
  named.sort((a, b) => a.name.localeCompare(b.name));
  return groups.has("") ? [...named, groups.get("")] : named;
}
