import { useEffect, useState } from "react";
import { clampQty } from "../config";
import styles from "./ProductPanel.module.css";

/** − / + quantity control. Typed values are clamped to whole numbers ≥ 0 on blur. */
export default function Stepper({ value, onChange, label }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const commit = (v) => {
    const n = clampQty(v);
    setText(String(n));
    onChange(n);
  };

  return (
    <div className={styles.stepper}>
      <button type="button" aria-label="Remove one" onClick={() => commit(value - 1)}>
        −
      </button>
      <input
        inputMode="numeric"
        aria-label={label}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => commit(text)}
        onKeyDown={(e) => e.key === "Enter" && commit(text)}
      />
      <button type="button" aria-label="Add one" onClick={() => commit(value + 1)}>
        +
      </button>
    </div>
  );
}
