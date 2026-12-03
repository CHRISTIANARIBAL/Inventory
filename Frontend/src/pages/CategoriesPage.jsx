import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ConfirmDialog from "../components/ConfirmDialog";
import ServerBanner from "../components/ServerBanner";
import { useToast } from "../components/Toast";
import { categoryColorVar } from "../config";
import { useProducts } from "../context/ProductsContext";
import styles from "./ListPage.module.css";

const messageFor = (err) =>
  err?.fieldErrors?.category_name?.join(" ") ??
  (err?.status === 0 ? "Can't reach the inventory server. Try again." : err?.message ?? "Something went wrong.");

export default function CategoriesPage() {
  const { categories, products, status, error, reload, addCategory, renameCategory, removeCategory } = useProducts();
  const toast = useToast();
  const [params] = useSearchParams();
  const newRef = useRef(null);

  const [newName, setNewName] = useState("");
  const [newError, setNewError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    if (params.get("new") === "1") newRef.current?.focus();
  }, [params]);

  const countFor = (id) => products.filter((p) => p.product_category === id).length;

  async function onAdd(e) {
    e.preventDefault();
    if (!newName.trim()) {
      setNewError("Enter a category name");
      return;
    }
    try {
      await addCategory(newName.trim());
      setNewName("");
      setNewError(null);
      toast("Category added");
    } catch (err) {
      setNewError(messageFor(err));
    }
  }

  function startRename(c) {
    setEditingId(c.category_id);
    setEditName(c.category_name);
    setEditError(null);
  }

  async function onRename(e) {
    e.preventDefault();
    if (!editName.trim()) {
      setEditError("Enter a category name");
      return;
    }
    try {
      await renameCategory(editingId, editName.trim());
      setEditingId(null);
      toast("Category renamed");
    } catch (err) {
      setEditError(messageFor(err));
    }
  }

  async function onDelete() {
    const c = deleting;
    setDeleting(null);
    try {
      await removeCategory(c.category_id);
      toast("Category deleted");
    } catch (err) {
      toast(messageFor(err));
    }
  }

  const deleteCount = deleting ? countFor(deleting.category_id) : 0;

  return (
    <main className={styles.page}>
      {status === "error" && <ServerBanner error={error} onRetry={reload} />}
      <h1 className={styles.title}>Categories</h1>
      <p className={styles.intro}>Group products the way your team looks for them. Each category gets a colour from the fiber colour code.</p>

      <form className={styles.addForm} onSubmit={onAdd} noValidate>
        <div>
          <label htmlFor="new-category">New category</label>
          <input
            id="new-category"
            ref={newRef}
            className={styles.input}
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              setNewError(null);
            }}
            aria-invalid={newError ? "true" : undefined}
            aria-describedby={newError ? "new-category-error" : undefined}
          />
        </div>
        <button type="submit" className="btn">
          Add category
        </button>
        {newError && (
          <p id="new-category-error" className={styles.error}>
            {newError}
          </p>
        )}
      </form>

      {status === "ready" && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Category</th>
                <th className={styles.num}>Products</th>
                <th>
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c, i) => (
                <tr key={c.category_id}>
                  {editingId === c.category_id ? (
                    <td colSpan={3}>
                      <form className={styles.inline} onSubmit={onRename} noValidate>
                        <span className={styles.jacket} style={{ background: categoryColorVar(i) }} />
                        <input
                          aria-label={`Rename ${c.category_name}`}
                          className={styles.input}
                          value={editName}
                          autoFocus
                          onChange={(e) => {
                            setEditName(e.target.value);
                            setEditError(null);
                          }}
                          onKeyDown={(e) => e.key === "Escape" && setEditingId(null)}
                        />
                        <button type="submit" className="btn">
                          Save
                        </button>
                        <button type="button" className="btn btn-quiet" onClick={() => setEditingId(null)}>
                          Cancel
                        </button>
                        {editError && <span className={styles.error}>{editError}</span>}
                      </form>
                    </td>
                  ) : (
                    <>
                      <td>
                        <span className={styles.nameCell}>
                          <span className={styles.jacket} style={{ background: categoryColorVar(i) }} />
                          {c.category_name}
                        </span>
                      </td>
                      <td className={styles.num}>
                        <Link to={`/products?category=${c.category_id}`} className={styles.countLink}>
                          {countFor(c.category_id)}
                        </Link>
                      </td>
                      <td className={styles.rowActions}>
                        <button type="button" className={styles.textBtn} onClick={() => startRename(c)}>
                          Rename
                        </button>
                        <button type="button" className={`${styles.textBtn} ${styles.dangerText}`} onClick={() => setDeleting(c)}>
                          Delete
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={3} className={styles.empty}>
                    No categories yet. Add one above to start sorting products.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title={deleting ? `Delete ${deleting.category_name}?` : ""}
        body={
          deleteCount
            ? `This also deletes its ${deleteCount} product${deleteCount === 1 ? "" : "s"}. It can't be undone.`
            : "It has no products."
        }
        confirmLabel="Delete category"
        danger
        onConfirm={onDelete}
        onCancel={() => setDeleting(null)}
      />
    </main>
  );
}
