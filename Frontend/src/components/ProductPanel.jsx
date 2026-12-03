import { useEffect, useMemo, useRef, useState } from "react";
import { formatPeso, parsePeso } from "../config";
import { useProducts } from "../context/ProductsContext";
import ConfirmDialog from "./ConfirmDialog";
import PesoInput from "./PesoInput";
import ProductThumb from "./ProductThumb";
import Stepper from "./Stepper";
import { useToast } from "./Toast";
import styles from "./ProductPanel.module.css";

// Form field → backend field
const FIELDS = {
  name: "product_name",
  description: "product_description",
  category: "product_category",
  qty: "product_quantity",
  buy: "product_purchase_price",
  sell: "product_selling_price",
  whole: "product_wholesale_price",
  supplier: "product_supplier",
};
const PRICE_FIELDS = ["buy", "sell", "whole"];

const priceText = (n) => (n === null || n === undefined ? "" : Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 }));

function formFrom(product) {
  return {
    name: product.product_name ?? "",
    description: product.product_description ?? "",
    category: String(product.product_category ?? ""),
    qty: product.product_quantity ?? 0,
    buy: priceText(product.product_purchase_price),
    sell: priceText(product.product_selling_price),
    whole: priceText(product.product_wholesale_price),
    supplier: product.product_supplier ?? "",
  };
}

/** Convert the form into backend values. Returns { values, errors }. */
function toBackend(form) {
  const errors = {};
  const values = {
    product_name: form.name.trim(),
    product_description: form.description.trim(),
    product_category: Number(form.category),
    product_quantity: form.qty,
    product_supplier: form.supplier.trim(),
  };
  for (const f of PRICE_FIELDS) {
    const n = parsePeso(form[f]);
    if (n === null) errors[f] = "Enter a price";
    else values[FIELDS[f]] = n;
  }
  return { values, errors };
}

function fieldErrorsFrom(apiError) {
  const byBackend = Object.fromEntries(Object.entries(FIELDS).map(([k, v]) => [v, k]));
  const errors = {};
  let general = null;
  for (const [key, messages] of Object.entries(apiError.fieldErrors ?? {})) {
    const text = Array.isArray(messages) ? messages.join(" ") : String(messages);
    if (byBackend[key]) errors[byBackend[key]] = text;
    else if (key === "product_image") errors.photo = text;
    else general = general ? `${general} ${text}` : text;
  }
  if (!Object.keys(errors).length && !general) {
    general = apiError.status === 0 ? "Can't reach the inventory server. Your changes are still here; try again." : apiError.message;
  }
  return { errors, general };
}

export function blankProduct(categoryId, categoryName) {
  return {
    product_id: null,
    product_name: "",
    product_description: "",
    product_image: null,
    product_quantity: 0,
    product_category: categoryId,
    category_name: categoryName,
    product_purchase_price: null,
    product_selling_price: null,
    product_wholesale_price: null,
    product_supplier: "",
  };
}

export default function ProductPanel({ product, mode = "edit", colorVar, onDirtyChange, onCreated, onCancelNew, onDeleted }) {
  const isNew = mode === "new";
  const { categories, saveProduct, addProduct, removeProduct } = useProducts();
  const [newPhoto, setNewPhoto] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const toast = useToast();
  const initial = useMemo(() => formFrom(product), [product]);
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const dirty = useMemo(() => Object.keys(initial).some((k) => initial[k] !== form[k]), [initial, form]);
  useEffect(() => onDirtyChange?.(dirty), [dirty, onDirtyChange]);
  useEffect(() => () => onDirtyChange?.(false), [onDirtyChange]); // closing the panel drops its edits

  const set = (key) => (value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function showApiError(e) {
    const { errors: fieldErrs, general: gen } = fieldErrorsFrom(e);
    setErrors(fieldErrs);
    setGeneral(gen);
  }

  async function onSave(e) {
    e.preventDefault();
    setGeneral(null);
    const { values, errors: localErrors } = toBackend(form);
    if (Object.keys(localErrors).length) {
      setErrors(localErrors);
      return;
    }
    setSaving(true);
    if (isNew) {
      try {
        const created = await addProduct(values, newPhoto ?? undefined);
        toast("Product added");
        onCreated?.(created);
      } catch (err) {
        showApiError(err);
        setSaving(false);
      }
      return;
    }
    const original = toBackend(initial).values;
    const changes = Object.fromEntries(Object.entries(values).filter(([k, v]) => original[k] !== v));
    if (!Object.keys(changes).length) {
      setSaving(false);
      return;
    }
    try {
      const updated = await saveProduct(product.product_id, changes);
      setForm(formFrom(updated));
      setErrors({});
      toast("Changes saved");
    } catch (err) {
      showApiError(err);
    } finally {
      setSaving(false);
    }
  }

  async function onPhoto(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (isNew) {
      setNewPhoto(file);
      return;
    }
    try {
      await saveProduct(product.product_id, {}, file);
      toast("Photo changed");
    } catch (err) {
      showApiError(err);
    }
  }

  async function onDelete() {
    setConfirmDelete(false);
    try {
      await removeProduct(product.product_id);
      toast("Product deleted");
      onDeleted?.();
    } catch (err) {
      showApiError(err);
    }
  }

  function onCancel() {
    if (isNew) {
      onCancelNew?.();
      return;
    }
    setForm(initial);
    setErrors({});
    setGeneral(null);
  }

  const buy = parsePeso(form.buy) ?? 0;
  const sell = parsePeso(form.sell) ?? 0;
  const whole = parsePeso(form.whole) ?? 0;
  const categoryName = categories.find((c) => String(c.category_id) === form.category)?.category_name ?? product.category_name;

  return (
    <form onSubmit={onSave} noValidate>
      <div className={styles.photo}>
        <ProductThumb product={product} colorVar={colorVar} size="lg" />
        <label className={styles.swap}>
          {isNew ? (newPhoto ? `Photo: ${newPhoto.name}` : "Add photo") : "Change photo"}
          <input ref={fileRef} type="file" accept="image/*" className="visually-hidden" onChange={onPhoto} />
        </label>
      </div>
      {errors.photo && <p className={styles.error}>{errors.photo}</p>}

      <h2 className={styles.title}>{isNew ? "New product" : product.product_name}</h2>
      <p className={styles.meta}>
        <span className={styles.jacket} style={{ background: colorVar }} />
        {categoryName}
      </p>

      {general && (
        <p role="alert" className={styles.general}>
          {general}
        </p>
      )}

      <div className={styles.field}>
        <span className={styles.label}>In stock</span>
        <Stepper value={form.qty} onChange={set("qty")} label="Quantity in stock" />
        {errors.qty && <p className={styles.error}>{errors.qty}</p>}
      </div>

      <div className={styles.prices}>
        <PesoInput id="price-buy" label="Purchase" value={form.buy} onChange={set("buy")} error={errors.buy} />
        <PesoInput id="price-sell" label="Selling" value={form.sell} onChange={set("sell")} error={errors.sell} />
        <PesoInput id="price-whole" label="Wholesale" value={form.whole} onChange={set("whole")} error={errors.whole} />
      </div>

      <p className={styles.profit}>
        You make <strong>{formatPeso(sell - buy)}</strong> per unit at selling price, <strong>{formatPeso(whole - buy)}</strong> at
        wholesale.
      </p>

      <TextField id="p-name" label="Name" value={form.name} onChange={set("name")} error={errors.name} />
      <TextField id="p-desc" label="Description" value={form.description} onChange={set("description")} error={errors.description} multiline />
      <TextField id="p-supplier" label="Supplier" value={form.supplier} onChange={set("supplier")} error={errors.supplier} />

      <div className={styles.field}>
        <label htmlFor="p-cat">Category</label>
        <select id="p-cat" className={styles.input} value={form.category} onChange={(e) => set("category")(e.target.value)}>
          {categories.map((c) => (
            <option key={c.category_id} value={String(c.category_id)}>
              {c.category_name}
            </option>
          ))}
        </select>
        {errors.category && <p className={styles.error}>{errors.category}</p>}
      </div>

      <div className={styles.actions}>
        <button type="button" className="btn btn-quiet" onClick={onCancel} disabled={(!dirty && !isNew) || saving}>
          Cancel
        </button>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "Saving…" : isNew ? "Add product" : "Save changes"}
        </button>
      </div>

      {!isNew && (
        <button type="button" className={styles.danger} onClick={() => setConfirmDelete(true)}>
          Delete product
        </button>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title={`Delete ${product.product_name}?`}
        body="This removes it from the inventory. It can't be undone."
        confirmLabel="Delete"
        danger
        onConfirm={onDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </form>
  );
}

export function TextField({ id, label, value, onChange, error, multiline = false }) {
  const Tag = multiline ? "textarea" : "input";
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <Tag
        id={id}
        className={styles.input}
        value={value}
        rows={multiline ? 2 : undefined}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
