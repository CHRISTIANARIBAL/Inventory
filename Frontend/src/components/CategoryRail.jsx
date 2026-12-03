import { categoryColorVar } from "../config";
import styles from "./CategoryRail.module.css";

export default function CategoryRail({ categories, products, activeId, onSelect, onNew }) {
  const countFor = (id) => products.filter((p) => p.product_category === id).length;
  return (
    <nav className={styles.rail} aria-label="Categories">
      <h2 className={styles.heading}>Categories</h2>
      <ul className={styles.list}>
        <li>
          <button type="button" aria-pressed={activeId === null} onClick={() => onSelect(null)}>
            <span className={styles.jacket} style={{ background: "var(--ink-3)" }} />
            All products
            <span className={styles.count}>{products.length}</span>
          </button>
        </li>
        {categories.map((c, i) => (
          <li key={c.category_id}>
            <button type="button" aria-pressed={activeId === c.category_id} onClick={() => onSelect(c.category_id)}>
              <span className={styles.jacket} style={{ background: categoryColorVar(i) }} />
              {c.category_name}
              <span className={styles.count}>{countFor(c.category_id)}</span>
            </button>
          </li>
        ))}
      </ul>
      {onNew && (
        <button type="button" className={styles.add} onClick={onNew}>
          + New category
        </button>
      )}
    </nav>
  );
}
