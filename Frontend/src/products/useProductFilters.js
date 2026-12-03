import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { normalize } from "./filters";

/** Filters live in the URL: ?category=&supplier=&q=&low=1 */
export function useProductFilters(categories, products) {
  const [params, setParams] = useSearchParams();

  const filters = useMemo(() => {
    const catId = Number(params.get("category"));
    const category = categories.some((c) => c.category_id === catId) ? catId : null;
    const rawSupplier = params.get("supplier");
    const match = rawSupplier && products.find((p) => normalize(p.product_supplier) === normalize(rawSupplier));
    return {
      category,
      supplier: match ? match.product_supplier : null,
      q: params.get("q") ?? "",
      low: params.get("low") === "1",
    };
  }, [params, categories, products]);

  const update = useCallback(
    (changes) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(changes)) {
            if (v === null || v === undefined || v === "" || v === false) next.delete(k);
            else next.set(k, v === true ? "1" : String(v));
          }
          return next;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  const setCategory = useCallback((id) => update({ category: id, supplier: null, low: false }), [update]);
  const setSupplier = useCallback((name) => update({ supplier: name, category: null, low: false }), [update]);
  const setLow = useCallback((on) => update({ low: on }), [update]);
  const clearSearch = useCallback(() => update({ q: null }), [update]);
  /** Show one category with no other filters (e.g. after adding a product there). */
  const showCategory = useCallback((id) => update({ category: id, supplier: null, low: false, q: null }), [update]);
  const clearAll = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);

  return { filters, setCategory, setSupplier, setLow, clearSearch, showCategory, clearAll };
}
