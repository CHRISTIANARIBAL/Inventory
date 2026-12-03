import styles from "./ProductPanel.module.css";

/** Price field. `value` is the raw text the person typed. */
export default function PesoInput({ id, label, value, onChange, error }) {
  const errorId = `${id}-error`;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.peso}>
        <span aria-hidden="true">₱</span>
        <input
          id={id}
          className={styles.input}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? errorId : undefined}
        />
      </div>
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
