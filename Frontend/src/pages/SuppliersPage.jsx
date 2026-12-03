import { Link } from "react-router-dom";
import ServerBanner from "../components/ServerBanner";
import { formatPeso } from "../config";
import { useProducts } from "../context/ProductsContext";
import { NO_SUPPLIER, summarizeSuppliers } from "../products/suppliers";
import styles from "./ListPage.module.css";

export default function SuppliersPage() {
  const { products, status, error, reload } = useProducts();
  const suppliers = summarizeSuppliers(products);

  return (
    <main className={styles.page}>
      {status === "error" && <ServerBanner error={error} onRetry={reload} />}
      <h1 className={styles.title}>Suppliers</h1>
      <p className={styles.intro}>Suppliers come from the supplier field on each product.</p>

      {status === "ready" && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Supplier</th>
                <th className={styles.num}>Products</th>
                <th className={styles.num}>Stock value at purchase price</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr key={s.name}>
                  <td>
                    {s.name === NO_SUPPLIER ? (
                      <span style={{ color: "var(--ink-2)" }}>{s.name}</span>
                    ) : (
                      <Link className={styles.rowLink} to={`/products?supplier=${encodeURIComponent(s.name)}`}>
                        {s.name}
                      </Link>
                    )}
                  </td>
                  <td className={styles.num}>{s.productCount}</td>
                  <td className={styles.num}>{formatPeso(s.stockValue)}</td>
                </tr>
              ))}
              {suppliers.length === 0 && (
                <tr>
                  <td colSpan={3} className={styles.empty}>
                    No suppliers yet. They appear here once products have a supplier filled in.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
