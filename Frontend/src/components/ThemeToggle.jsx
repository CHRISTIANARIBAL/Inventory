import { useEffect, useState } from "react";
import { applyTheme, getInitialTheme } from "../theme";
import { MoonIcon, SunIcon } from "./icons";
import styles from "./TopBar.module.css";

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const dark = theme === "dark";
  return (
    <button
      type="button"
      className={styles.themeBtn}
      aria-pressed={dark}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {dark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
      <span>{dark ? "Light mode" : "Dark mode"}</span>
    </button>
  );
}
