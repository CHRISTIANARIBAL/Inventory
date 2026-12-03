import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as api from "../api";

const ProductsContext = createContext(null);

const byId = (a, b) => a.category_id - b.category_id;

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setStatus("loading");
    setError(null);
    try {
      const [p, c] = await Promise.all([api.listProducts(), api.listCategories()]);
      setProducts(p);
      setCategories([...c].sort(byId));
      setStatus("ready");
    } catch (e) {
      setError(e);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const replaceProduct = (updated) =>
    setProducts((list) => list.map((p) => (p.product_id === updated.product_id ? updated : p)));

  const saveProduct = useCallback(async (id, changes, file) => {
    let updated = Object.keys(changes).length ? await api.updateProduct(id, changes) : null;
    if (file) updated = await api.uploadPhoto(id, file);
    if (updated) replaceProduct(updated);
    return updated;
  }, []);

  const addProduct = useCallback(async (data, file) => {
    const created = await api.createProduct(data, file);
    setProducts((list) => [...list, created]);
    return created;
  }, []);

  const removeProduct = useCallback(async (id) => {
    await api.deleteProduct(id);
    setProducts((list) => list.filter((p) => p.product_id !== id));
  }, []);

  const addCategory = useCallback(async (name) => {
    const created = await api.createCategory(name);
    setCategories((list) => [...list, created].sort(byId));
    return created;
  }, []);

  const renameCategory = useCallback(async (id, name) => {
    const updated = await api.renameCategory(id, name);
    setCategories((list) => list.map((c) => (c.category_id === id ? updated : c)));
    setProducts((list) =>
      list.map((p) => (p.product_category === id ? { ...p, category_name: updated.category_name } : p))
    );
    return updated;
  }, []);

  const removeCategory = useCallback(async (id) => {
    await api.deleteCategory(id);
    setCategories((list) => list.filter((c) => c.category_id !== id));
    setProducts((list) => list.filter((p) => p.product_category !== id));
  }, []);

  const value = useMemo(
    () => ({
      products,
      categories,
      status,
      error,
      reload,
      saveProduct,
      addProduct,
      removeProduct,
      addCategory,
      renameCategory,
      removeCategory,
    }),
    [products, categories, status, error, reload, saveProduct, addProduct, removeProduct, addCategory, renameCategory, removeCategory]
  );

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error("useProducts must be used inside <ProductsProvider>");
  return ctx;
}
