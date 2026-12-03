import { formatMargin, formatPeso, isLow } from "../config";
import ProductThumb from "./ProductThumb";
import styles from "./ProductTable.module.css";

export default function ProductTable({ products, selectedId, onSelect, colorFor, emptyState }) {
  function onKeyDown(e, id) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelect(id);
    }
  }

  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Product</th>
            <th className={styles.colCat}>Category</th>
            <th className={styles.colSup}>Supplier</th>
            <th className={styles.num}>In stock</th>
            <th className={`${styles.num} ${styles.colBuy}`}>Purchase</th>
            <th className={styles.num}>Selling</th>
            <th className={`${styles.num} ${styles.colWhole}`}>Wholesale</th>
            <th className={`${styles.num} ${styles.colMargin}`}>Margin</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr
              key={p.product_id}
              tabIndex={0}
              aria-selected={p.product_id === selectedId}
              onClick={() => onSelect(p.product_id)}
              onKeyDown={(e) => onKeyDown(e, p.product_id)}
            >
              <td>
                <div className={styles.prod}>
                  <ProductThumb product={p} colorVar={colorFor(p.product_category)} />
                  <div className={styles.text}>
                    <div className={styles.name}>{p.product_name}</div>
                    <div className={styles.desc}>{p.product_description}</div>
                  </div>
                </div>
              </td>
              <td className={`${styles.muted} ${styles.colCat}`}>{p.category_name}</td>
              <td className={`${styles.muted} ${styles.colSup}`}>{p.product_supplier}</td>
              <td className={styles.num}>
                <span className={styles.qty}>{p.product_quantity}</span>
                {isLow(p) && <span className={styles.low}>Low</span>}
              </td>
              <td className={`${styles.num} ${styles.colBuy}`}>{formatPeso(p.product_purchase_price)}</td>
              <td className={styles.num}>{formatPeso(p.product_selling_price)}</td>
              <td className={`${styles.num} ${styles.colWhole}`}>{formatPeso(p.product_wholesale_price)}</td>
              <td className={`${styles.num} ${styles.muted} ${styles.colMargin}`}>{formatMargin(p)}</td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr>
              <td colSpan={8} className={styles.empty}>
                {emptyState}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
