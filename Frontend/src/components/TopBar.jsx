import { NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import { SearchIcon } from "./icons";
import styles from "./TopBar.module.css";

function Logo() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
      <rect x="1" y="1" width="24" height="24" rx="6" style={{ fill: "var(--ink)" }} />
      <path d="M8 17c2.5-6 7.5-6 10 0" stroke="var(--cat-1)" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="13" cy="9" r="2" style={{ fill: "var(--surface)" }} />
    </svg>
  );
}

export default function TopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const onProducts = location.pathname.startsWith("/products");
  const q = onProducts ? params.get("q") ?? "" : "";

  function onSearch(e) {
    const next = new URLSearchParams(onProducts ? params : undefined);
    const value = e.target.value;
    if (value) next.set("q", value);
    else next.delete("q");
    const search = next.toString();
    navigate({ pathname: "/products", search: search ? `?${search}` : "" }, { replace: onProducts });
  }

  return (
    <header className={styles.bar}>
      <div className={styles.mark}>
        <Logo />
        <span className={styles.markText}>JUJIEDSO</span>
      </div>
      <nav className={styles.tabs} aria-label="Main">
        <NavLink to="/products">Products</NavLink>
        <NavLink to="/categories">Categories</NavLink>
        <NavLink to="/suppliers">Suppliers</NavLink>
        <span className={styles.soon} title="Not in the backend yet">
          Purchase orders
        </span>
      </nav>
      <div className={styles.right}>
        <label className={styles.search}>
          <SearchIcon size={16} style={{ color: "var(--ink-3)" }} />
          <input type="search" value={q} onChange={onSearch} placeholder="Search products or suppliers" aria-label="Search products or suppliers" />
        </label>
        <ThemeToggle />
        <div className={styles.me} title="Signed in">
          GC
        </div>
      </div>
    </header>
  );
}
