import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useBlocker, useNavigate } from "react-router-dom";
import CategoryRail from "../components/CategoryRail";
import ConfirmDialog from "../components/ConfirmDialog";
import ProductPanel, { blankProduct } from "../components/ProductPanel";
import ProductTable from "../components/ProductTable";
import ServerBanner from "../components/ServerBanner";
import { categoryColorVar, formatPeso, isLow } from "../config";
import { useProducts } from "../context/ProductsContext";
import { downloadCsv } from "../products/exportCsv";
import { filterProducts } from "../products/filters";
import { useProductFilters } from "../products/useProductFilters";
import styles from "./ProductsPage.module.css";

const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

function activeCategoryFor(categoryId, categories) {
  return categories.find((c) => c.category_id === categoryId) ?? categories[0] ?? null;
}

export default function ProductsPage() {
  const { products, categories, status, error, reload } = useProducts();
  const { filters, setCategory, setLow, clearSearch, showCategory } = useProductFilters(categories, products);
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState(null);
  const [dirty, setDirty] = useState(false);
  const dirtyRef = useRef(false);
  const [pendingSelect, setPendingSelect] = useState(null);
  const onDirtyChange = useCallback((d) => {
    dirtyRef.current = d;
    setDirty(d);
  }, []);
  const clearDirty = () => onDirtyChange(false);

  // Any URL change (category, search, low filter, nav links, back) while
  // the panel has unsaved edits asks first.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirtyRef.current &&
      (currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search)
  );

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const NEW = "new";
  const creating = selectedId === NEW;

  function requestSelect(id) {
    if (id === selectedId || (!creating && id === selected?.product_id)) return;
    if (dirty) setPendingSelect(id);
    else setSelectedId(id);
  }
  const startNew = () => requestSelect(NEW);

  const colorFor = useMemo(() => {
    const index = new Map(categories.map((c, i) => [c.category_id, i]));
    return (categoryId) => (index.has(categoryId) ? categoryColorVar(index.get(categoryId)) : "var(--ink-3)");
  }, [categories]);

  // Products in the current category/supplier, before search and low filters.
  const scope = useMemo(
    () => filterProducts(products, { category: filters.category, supplier: filters.supplier }),
    [products, filters.category, filters.supplier]
  );
  const visible = useMemo(() => filterProducts(products, filters), [products, filters]);
  const lowCount = scope.filter(isLow).length;

  const selected = creating ? null : visible.find((p) => p.product_id === selectedId) ?? visible[0] ?? null;
  const newCategory = activeCategoryFor(filters.category, categories);
  const nextAfter = (id) => {
    const i = visible.findIndex((p) => p.product_id === id);
    return (visible[i + 1] ?? visible[i - 1] ?? null)?.product_id ?? null;
  };
  const activeCategory = categories.find((c) => c.category_id === filters.category);
  const title = filters.supplier ?? activeCategory?.category_name ?? "All products";
  const stockValue = visible.reduce((sum, p) => sum + p.product_quantity * p.product_purchase_price, 0);

  let summary;
  if (filters.low) {
    summary = (
      <>
        Showing the {lowCount} running low.{" "}
        <button type="button" className={styles.lowLink} onClick={() => setLow(false)}>
          Show everything
        </button>
      </>
    );
  } else {
    const lead =
      filters.category || filters.supplier
        ? `${plural(scope.length, "product")}. `
        : `${plural(scope.length, "product")} in ${plural(categories.length, "category", "categories")}. `;
    summary = (
      <>
        {lead}
        {lowCount > 0 ? (
          <button type="button" className={styles.lowLink} onClick={() => setLow(true)}>
            {lowCount} running low
          </button>
        ) : (
          "Nothing is running low."
        )}
      </>
    );
  }

  const emptyState = filters.q ? (
    <>
      No products match "{filters.q}".{" "}
      <button type="button" className="link-btn" onClick={clearSearch}>
        Clear search
      </button>
    </>
  ) : (
    <>
      No products here yet. Add one to start tracking stock for this category.{" "}
      <button type="button" className="btn" style={{ marginLeft: 8 }} onClick={startNew}>
        Add product
      </button>
    </>
  );

  return (
    <div className={styles.wrap}>
      <CategoryRail
        categories={categories}
        products={products}
        activeId={filters.category}
        onSelect={setCategory}
        onNew={() => navigate("/categories?new=1")}
      />

      <main className={styles.main}>
        {status === "error" && <ServerBanner error={error} onRetry={reload} />}

        <div className={styles.head}>
          <div>
            <h1 className={styles.title}>{title}</h1>
            {status === "ready" && <p className={styles.summary}>{summary}</p>}
            {status === "loading" && <p className={styles.summary}>Loading products…</p>}
          </div>
          <div className={styles.actions}>
            <button type="button" className="btn btn-quiet" onClick={() => downloadCsv(visible)} disabled={!visible.length}>
              Export
            </button>
            <button type="button" className="btn" onClick={startNew} disabled={!categories.length}>
              Add product
            </button>
          </div>
        </div>

        {status === "ready" && (
          <>
            <ProductTable
              products={visible}
              selectedId={selected?.product_id}
              onSelect={requestSelect}
              colorFor={colorFor}
              emptyState={emptyState}
            />
            <div className={styles.foot}>
              <span>
                Showing {visible.length} of {products.length}
              </span>
              <span>
                Stock value at purchase price: <strong>{formatPeso(stockValue)}</strong>
              </span>
            </div>
          </>
        )}
      </main>

      <aside className={styles.detail} aria-label="Product details">
        {status === "ready" && creating && newCategory && (
          <ProductPanel
            key="new"
            mode="new"
            product={blankProduct(newCategory.category_id, newCategory.category_name)}
            colorVar={colorFor(newCategory.category_id)}
            onDirtyChange={onDirtyChange}
            onCreated={(created) => {
              clearDirty();
              setSelectedId(created.product_id);
              // Don't let the current filters hide what was just added.
              if (!filterProducts([created], filters).length) showCategory(created.product_category);
            }}
            onCancelNew={() => {
              clearDirty();
              setSelectedId(null);
            }}
          />
        )}
        {status === "ready" && selected && (
          <ProductPanel
            key={selected.product_id}
            product={selected}
            colorVar={colorFor(selected.product_category)}
            onDirtyChange={onDirtyChange}
            onDeleted={() => {
              clearDirty();
              setSelectedId(nextAfter(selected.product_id));
            }}
          />
        )}
        {status === "ready" && !selected && !creating && (
          <p className={styles.summary}>Select a product to see its details.</p>
        )}
      </aside>

      <ConfirmDialog
        open={pendingSelect !== null || blocker.state === "blocked"}
        title="Discard changes?"
        body="Your edits to this product haven't been saved."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        onConfirm={() => {
          clearDirty();
          if (blocker.state === "blocked") blocker.proceed();
          else setSelectedId(pendingSelect);
          setPendingSelect(null);
        }}
        onCancel={() => {
          if (blocker.state === "blocked") blocker.reset();
          setPendingSelect(null);
        }}
      />
    </div>
  );
}
