# JUJIEDSO Inventory Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A standalone React app (Products, Categories, Suppliers, light/dark) that reads and writes the colleague's Django `Product`/`Category` data, usable today on sample data.

**Architecture:** Vite + React SPA. All server traffic goes through `src/api/` (real `fetch` client or an in-memory mock with the identical interface, chosen by `VITE_USE_MOCK`). A `ProductsContext` holds products and categories; pages derive filtered views in the browser, with filters stored in the URL query string. Styling is plain CSS: global tokens on `:root` / `:root[data-theme="dark"]` plus CSS Modules per component.

**Tech Stack:** React 19, Vite, JavaScript (JSX), React Router, plain CSS + CSS Modules, `fetch`. Dev-only: Vitest, @testing-library/react, @testing-library/user-event, @testing-library/jest-dom, jsdom.

**Spec:** `docs/superpowers/specs/2026-12-03-inventory-frontend-design.md`. Visual reference: `.superpowers/brainstorm/1076-1796272687/content/products-v3.html` (open it in a browser; copy its CSS values).

## Global Constraints

- **No git in this folder.** The user keeps the project local for now and will upload it later. Skip every "Commit" step; do not run `git init`.
- No Tailwind, no UI/component kits, no icon library, no data-fetching or state library. Runtime deps are exactly: `react`, `react-dom`, `react-router-dom`.
- Field names are the backend's own: `product_id, product_name, product_image, product_description, product_quantity, product_category, category_name, product_selling_price, product_purchase_price, product_wholesale_price, product_supplier`; `category_id, category_name`.
- Only `src/api/api.js` calls `fetch`. Pages/components import from `src/api/index.js` only.
- Low stock: `product_quantity <= 5` (`LOW_STOCK = 5` in `src/config.js`).
- Currency: `₱4,200` — en-PH grouping, no decimals unless cents are non-zero (`₱18.50`).
- Margin % = (selling − purchase) ÷ selling, rounded to whole percent; selling 0 → `—`.
- Category colours by position (sorted by `category_id`): blue, orange, green, brown, slate, violet, red, yellow, rose, aqua, cycling after 10.
- Font: Atkinson Hyperlegible Next 400/500/600/700, one family. Numbers right-aligned, `font-variant-numeric: tabular-nums`.
- Copy: sentence case, no all-caps labels, no `·` meta strings, no `→` on buttons. "Save changes" → toast "Changes saved".
- Theme: stored in `localStorage["juj-theme"]`; first visit follows `prefers-color-scheme`.
- Radii 7px controls / 9px table & panels; no drop shadows; no load animations.

## Review Focus

1. Prices typed with grouping commas (`4,200`) or blank in the panel — expect parse to number, blank → field error "Enter a price", never `NaN` sent. → test in Task 9.
2. `product_image` is `null` (backend making it optional) — expect category icon placeholder, no broken `<img>`. → test in Task 8.
3. Stepper/quantity typed negative, decimal or letters — expect clamped to integer ≥ 0. → test in Task 9.
4. URL filter points at a category/supplier that no longer exists (deleted, or stale bookmark) — expect fallback to "All products", no blank page. → test in Task 7.
5. Selling price 0 — margin shows `—`, profit sentence still renders. → test in Task 2.

---

### Task 1: Project scaffold, tokens, dev proxy

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `.env.development`, `.gitignore`, `src/main.jsx`, `src/App.jsx`, `src/styles/tokens.css`, `src/styles/global.css`, `src/test/setup.js`
- Test: `src/App.test.jsx`

**Interfaces:**
- Produces: `<App />` (router with routes `/` → redirect `/products`, `/products`, `/categories`, `/suppliers`); CSS variables from the spec's token table, plus `--sunk --hover --hover-2 --tile --field --avatar --icon --on-action --ring` and `--cat-0`…`--cat-9` (light & dark) copied from the mockup.

- [ ] **Step 1:** `npm create vite@latest . -- --template react`, then `npm i react-router-dom` and `npm i -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom`. Delete template demo files/CSS.
- [ ] **Step 2:** `vite.config.js`: `server.proxy` `{ "/api": "http://localhost:8000", "/media": "http://localhost:8000" }`; `test: { environment: "jsdom", setupFiles: "src/test/setup.js", globals: true }`. `.env.development`: `VITE_USE_MOCK=true`. `index.html` loads the Google Fonts link for Atkinson Hyperlegible Next. Add `"test": "vitest"` script.
- [ ] **Step 3: Write the failing test** `src/App.test.jsx`

```jsx
test("redirects / to products and shows the main nav", async () => {
  window.history.pushState({}, "", "/");
  render(<App />);
  expect(await screen.findByRole("link", { name: "Products" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Categories" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Suppliers" })).toBeInTheDocument();
  expect(screen.getByText("Purchase orders")).toHaveAttribute("title", "Not in the backend yet");
});
```

- [ ] **Step 4:** Run `npx vitest run src/App.test.jsx` — expect FAIL.
- [ ] **Step 5:** Implement `App` with `BrowserRouter`, placeholder pages, and a minimal nav (TopBar proper comes in Task 6). Write `tokens.css` and `global.css` (body font, page bg, focus ring `2px solid var(--action)`, reduced-motion rule) from the mockup.
- [ ] **Step 6:** Run test — PASS. `npm run dev` opens with correct font/background.
- [ ] **Step 7: Commit** `chore: scaffold vite react app with tokens and dev proxy`

---

### Task 2: Formatting and business rules

**Files:**
- Create: `src/config.js`
- Test: `src/config.test.js`

**Interfaces:**
- Produces: `LOW_STOCK = 5`; `isLow(product) -> boolean`; `formatPeso(n: number) -> string`; `marginPct(product) -> number | null`; `formatMargin(product) -> string`; `categoryColorVar(index: number) -> string` (returns `"var(--cat-N)"`); `parsePeso(text: string) -> number | null`; `clampQty(value) -> number`.

- [ ] **Step 1: Write the failing tests**

```js
test("formatPeso", () => {
  expect(formatPeso(4200)).toBe("₱4,200");
  expect(formatPeso(38500)).toBe("₱38,500");
  expect(formatPeso(18.5)).toBe("₱18.50");
  expect(formatPeso(-3080)).toBe("-₱3,080");
});
test("isLow at the threshold", () => {
  expect(isLow({ product_quantity: 5 })).toBe(true);
  expect(isLow({ product_quantity: 6 })).toBe(false);
});
test("margin", () => {
  const p = { product_selling_price: 4200, product_purchase_price: 3080 };
  expect(marginPct(p)).toBe(27);
  expect(formatMargin(p)).toBe("27%");
  expect(formatMargin({ product_selling_price: 0, product_purchase_price: 10 })).toBe("—");
});
test("category colours cycle after 10", () => {
  expect(categoryColorVar(0)).toBe("var(--cat-0)");
  expect(categoryColorVar(11)).toBe("var(--cat-1)");
});
test("parsePeso", () => {
  expect(parsePeso("4,200")).toBe(4200);
  expect(parsePeso(" 18.50 ")).toBe(18.5);
  expect(parsePeso("")).toBeNull();
  expect(parsePeso("abc")).toBeNull();
});
test("clampQty", () => {
  expect(clampQty("-3")).toBe(0);
  expect(clampQty("4.7")).toBe(4);
  expect(clampQty("x")).toBe(0);
});
```

- [ ] **Step 2:** Run `npx vitest run src/config.test.js` — FAIL.
- [ ] **Step 3:** Implement. `formatPeso` via `Intl.NumberFormat("en-PH", { minimumFractionDigits: hasCents ? 2 : 0, maximumFractionDigits: 2 })` prefixed `₱`.
- [ ] **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: add currency, margin and low-stock rules`

---

### Task 3: Real API client

**Files:**
- Create: `src/api/api.js`
- Test: `src/api/api.test.js`

**Interfaces:**
- Produces (all return Promises): `listProducts()`, `getProduct(id)`, `createProduct(data, file?)`, `updateProduct(id, changes)`, `uploadPhoto(id, file)`, `deleteProduct(id)`, `listCategories()`, `createCategory(name)`, `renameCategory(id, name)`, `deleteCategory(id)`. Products/categories are returned exactly as the backend sends them. Errors: `class ApiError extends Error { status: number; fieldErrors: Record<string,string[]> }` exported from this file. Network failure → `ApiError` with `status: 0`.

- [ ] **Step 1: Write the failing tests** (stub `global.fetch` with `vi.fn`)

```js
test("PATCH sends JSON, CSRF header and cookies", async () => {
  document.cookie = "csrftoken=abc123";
  fetch.mockResolvedValue(new Response(JSON.stringify({ product_id: 4 }), { status: 200 }));
  await updateProduct(4, { product_quantity: 5 });
  const [url, opts] = fetch.mock.calls[0];
  expect(url).toBe("/api/products/4/");
  expect(opts.method).toBe("PATCH");
  expect(opts.credentials).toBe("include");
  expect(opts.headers["X-CSRFToken"]).toBe("abc123");
  expect(opts.headers["Content-Type"]).toBe("application/json");
  expect(JSON.parse(opts.body)).toEqual({ product_quantity: 5 });
});
test("uploadPhoto sends FormData without a Content-Type", async () => {
  fetch.mockResolvedValue(new Response("{}", { status: 200 }));
  await uploadPhoto(4, new File(["x"], "a.jpg"));
  const opts = fetch.mock.calls[0][1];
  expect(opts.body).toBeInstanceOf(FormData);
  expect(opts.body.get("product_image")).toBeInstanceOf(File);
  expect(opts.headers["Content-Type"]).toBeUndefined();
});
test("400 becomes ApiError with field errors", async () => {
  fetch.mockResolvedValue(new Response(JSON.stringify({ product_name: ["This field is required."] }), { status: 400 }));
  await expect(createProduct({})).rejects.toMatchObject({ status: 400, fieldErrors: { product_name: ["This field is required."] } });
});
test("network failure becomes status 0", async () => {
  fetch.mockRejectedValue(new TypeError("Failed to fetch"));
  await expect(listProducts()).rejects.toMatchObject({ status: 0 });
});
test("DELETE 204 resolves null", async () => {
  fetch.mockResolvedValue(new Response(null, { status: 204 }));
  await expect(deleteProduct(4)).resolves.toBeNull();
});
```

- [ ] **Step 2:** Run `npx vitest run src/api/api.test.js` — FAIL.
- [ ] **Step 3:** Implement one private `request(path, options)` plus the named exports. `createProduct(data, file)` uses FormData when `file` is given.
- [ ] **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: add fetch API client with CSRF and error handling`

---

### Task 4: Mock API and switch

**Files:**
- Create: `src/api/api.mock.js`, `src/api/sampleData.js`, `src/api/index.js`
- Test: `src/api/api.mock.test.js`

**Interfaces:**
- Consumes: `ApiError` from Task 3.
- Produces: `api.mock.js` exports the same names and return shapes as Task 3 (each product includes `category_name`; `product_image: null`), plus `resetMock()` for tests. `index.js` re-exports from mock when `import.meta.env.VITE_USE_MOCK === "true"`, else from `api.js`, and re-exports `ApiError`.
- `sampleData.js`: the 13 products and 6 categories from the mockup (ONTs & routers, Fiber cable, Passive & connectors, CCTV, Core network, Tools & consumables), field names as the backend's.

- [ ] **Step 1: Write the failing tests**

```js
beforeEach(resetMock);
test("lists sample data", async () => {
  expect(await listProducts()).toHaveLength(13);
  expect(await listCategories()).toHaveLength(6);
});
test("update persists and returns the product", async () => {
  const p = await updateProduct(4, { product_quantity: 9 });
  expect(p.product_quantity).toBe(9);
  expect((await getProduct(4)).product_quantity).toBe(9);
});
test("create requires a name", async () => {
  await expect(createProduct({ product_name: "" })).rejects.toMatchObject({ status: 400, fieldErrors: { product_name: ["This field is required."] } });
});
test("deleting a category cascades to its products", async () => {
  await deleteCategory(3);
  expect((await listProducts()).some(p => p.product_category === 3)).toBe(false);
});
test("renaming a category updates category_name on products", async () => {
  await renameCategory(4, "Cameras");
  expect((await getProduct(4)).category_name).toBe("Cameras");
});
```

- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Implement with a deep-copied in-memory store and a 150 ms `setTimeout` delay (0 under `import.meta.env.MODE === "test"`). `uploadPhoto` stores `URL.createObjectURL(file)` as `product_image`.
- [ ] **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: add in-memory mock API with sample data`

---

### Task 5: ProductsContext

**Files:**
- Create: `src/context/ProductsContext.jsx`
- Test: `src/context/ProductsContext.test.jsx`

**Interfaces:**
- Consumes: everything from `src/api/index.js`.
- Produces: `<ProductsProvider>` and `useProducts()` returning `{ products, categories, status: "loading"|"ready"|"error", error, reload(), saveProduct(id, changes, file?), addProduct(data, file?), removeProduct(id), addCategory(name), renameCategory(id, name), removeCategory(id) }`. Mutators await the API, then update state in place with the returned object; on failure they rethrow the `ApiError` and leave state untouched. `categories` are sorted by `category_id`. `removeCategory` also drops that category's products from state.

- [ ] **Step 1: Write the failing tests** (render a probe component inside the provider against the mock API)

```jsx
test("loads then exposes data", async () => { /* status goes loading → ready, products.length 13 */ });
test("saveProduct updates in place", async () => { /* after saveProduct(4,{product_quantity:9}) products find id 4 qty 9 */ });
test("failed save leaves state and rethrows", async () => { /* mock updateProduct rejects ApiError; expect rejection, qty unchanged */ });
test("removeCategory drops its products", async () => { /* after removeCategory(3) no product_category 3 */ });
test("load failure sets status error and reload retries", async () => { /* listProducts rejects once {status:0}, then resolves */ });
```

- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement. **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: add products context`

---

### Task 6: Top bar, theme toggle, search box

**Files:**
- Create: `src/components/TopBar.jsx`, `TopBar.module.css`, `src/components/ThemeToggle.jsx`, `src/theme.js`, `src/components/icons/index.jsx`
- Modify: `src/App.jsx` (use TopBar, wrap in `ProductsProvider`)
- Test: `src/components/ThemeToggle.test.jsx`, `src/components/TopBar.test.jsx`

**Interfaces:**
- Produces: `getInitialTheme() -> "light"|"dark"`, `applyTheme(t)` (sets `document.documentElement.dataset.theme`, writes `localStorage["juj-theme"]`). Icons: `OntIcon, ReelIcon, NapIcon, PlugIcon, CamIcon, RackIcon, SfpIcon, ToolIcon, SearchIcon, SunIcon, MoonIcon`, all `({ size = 24, ...props })` inline SVG from the mockup's symbols. Search writes `?q=` on `/products` (navigates there from other pages).

- [ ] **Step 1: Write the failing tests**

```jsx
test("theme follows OS on first visit and toggles + persists", async () => {
  localStorage.clear();
  window.matchMedia = () => ({ matches: true, addEventListener(){}, removeEventListener(){} });
  render(<ThemeToggle />);
  expect(document.documentElement.dataset.theme).toBe("dark");
  await userEvent.click(screen.getByRole("button", { name: "Light mode" }));
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(localStorage.getItem("juj-theme")).toBe("light");
  expect(screen.getByRole("button", { name: "Dark mode" })).toHaveAttribute("aria-pressed", "false");
});
test("typing in search sets ?q on /products", async () => { /* type "ont" → location.search contains q=ont */ });
```

- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement, matching the mockup's top bar (logo SVG with `var(--ink)` / `var(--surface)` fills, tabs with 2px action underline). **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: add top bar with search and theme toggle`

---

### Task 7: Filtering logic and URL state

**Files:**
- Create: `src/products/filters.js`, `src/products/useProductFilters.js`
- Test: `src/products/filters.test.js`, `src/products/useProductFilters.test.jsx`

**Interfaces:**
- Produces: `filterProducts(products, { category: number|null, supplier: string|null, q: string, low: boolean }) -> Product[]` (q matches name, description, supplier; case-insensitive; trimmed). `useProductFilters(categories, products) -> { filters, setCategory(id|null), setSupplier(name|null), setLow(bool), clearAll() }` reading/writing `?category=&supplier=&q=&low=1`; a `category` id not in `categories` or a `supplier` not present in `products` resolves to `null`.

- [ ] **Step 1: Write the failing tests**

```js
test("q matches supplier, case-insensitive", () => {
  expect(filterProducts(sample, { q: "  ardent " }).every(p => p.product_supplier === "Ardent Network Inc.")).toBe(true);
});
test("low + category combine", () => {
  expect(filterProducts(sample, { category: 2, low: true }).map(p => p.product_name))
    .toEqual(["1-core FTTH drop cable", "24-core ADSS cable"]);
});
test("regex characters in q are literal", () => {
  expect(filterProducts(sample, { q: "(" })).toEqual([]);
});
```
```jsx
test("unknown category in URL falls back to all", () => { /* route /products?category=99 → filters.category === null */ });
test("setLow writes low=1 and keeps q", () => { /* start ?q=nap, setLow(true) → ?q=nap&low=1 */ });
```

- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement with `useSearchParams`. **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: add product filters with URL state`

---

### Task 8: Products page — rail, table, summary, footer, states

**Files:**
- Create: `src/pages/ProductsPage.jsx`, `ProductsPage.module.css`, `src/components/CategoryRail.jsx`, `CategoryRail.module.css`, `src/components/ProductTable.jsx`, `ProductTable.module.css`, `src/components/ProductThumb.jsx`, `src/components/ServerBanner.jsx`
- Test: `src/pages/ProductsPage.test.jsx`

**Interfaces:**
- Consumes: `useProducts` (Task 5), `useProductFilters`/`filterProducts` (Task 7), config helpers (Task 2), icons (Task 6).
- Produces: `<ProductTable products selectedId onSelect(id) />`, `<CategoryRail categories products activeId onSelect(id|null) onNew() />`, `<ProductThumb product colorVar size />` (shows `<img>` when `product_image`, else the category's icon: ONTs & routers→Ont, Fiber cable→Reel, Passive & connectors→Nap, CCTV→Cam, Core network→Rack, Tools→Tool, unknown→Nap). Page keeps `selectedId` in state (default: first visible row).

Exact copy:
- Title: `All products` or the category name; supplier filter → the supplier name.
- Summary: `13 products in 6 categories. ` + button `5 running low` | `Nothing is running low.`; in a category: `4 products. …`; when low filter on: `Showing the 5 running low. ` + button `Show everything`.
- Footer: `Showing 8 of 13` and `Stock value at purchase price: ₱…`.
- Empty category: `No products here yet. Add one to start tracking stock for this category.` + `Add product`.
- No search match: `No products match "<q>".` + `Clear search`.
- Server down (`status === "error"` and `error.status === 0`): `Can't reach the inventory server. Check that Django is running on port 8000, then reload.` + `Retry`.

- [ ] **Step 1: Write the failing tests** (mock API)

```jsx
test("summary, low filter and clear", async () => {
  renderAt("/products");
  expect(await screen.findByText(/13 products in 6 categories\./)).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "5 running low" }));
  expect(screen.getAllByRole("row")).toHaveLength(1 + 5);
  await userEvent.click(screen.getByRole("button", { name: "Show everything" }));
  expect(screen.getAllByRole("row")).toHaveLength(1 + 13);
});
test("category rail filters and shows counts", async () => { /* click "Fiber cable 2" → heading "Fiber cable", 2 rows */ });
test("row is keyboard selectable", async () => { /* focus row "ZTE F670L", press Enter → aria-selected true */ });
test("Low tag has text, not just colour", async () => { /* row "Tapo C246D" contains text "Low" */ });
test("null image shows the icon placeholder, no img", async () => { /* within row Tapo: queryByRole("img") null */ });
test("footer stock value", async () => { /* category CCTV → "₱9,240" (3 × 3,080) */ });
test("server down banner retries", async () => { /* listProducts rejects {status:0} → banner text; click Retry → table */ });
```

- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement, matching the mockup's layout/CSS and the spec's Responsive breakpoints (1700 / 1180 / 760). **Step 4:** Run — PASS. Open `npm run dev`, compare side-by-side with `products-v3.html` in both themes.
- [ ] **Step 5: Commit** `feat: build products list page`

---

### Task 9: Product edit panel

**Files:**
- Create: `src/components/ProductPanel.jsx`, `ProductPanel.module.css`, `src/components/Stepper.jsx`, `src/components/PesoInput.jsx`, `src/components/Toast.jsx`, `src/components/ConfirmDialog.jsx`
- Modify: `src/pages/ProductsPage.jsx` (render panel for `selectedId`)
- Test: `src/components/ProductPanel.test.jsx`

**Interfaces:**
- Consumes: `saveProduct`, `categories` (Task 5); `parsePeso`, `clampQty`, `formatPeso` (Task 2); `ProductThumb` (Task 8).
- Produces: `<ProductPanel product={Product|null} mode="edit"|"new" onDone() />`; `<Stepper value onChange label />`; `<PesoInput id label value onChange error />` (value is the text the user typed); `useToast() -> show(message)`; `<ConfirmDialog open title body confirmLabel onConfirm onCancel />` (native `<dialog>`). Panel sends only changed fields in the PATCH. Switching rows with unsaved edits opens ConfirmDialog: title `Discard changes?`, confirm `Discard`, cancel `Keep editing`.

Exact copy: profit sentence `You make ₱1,120 per unit at selling price, ₱620 at wholesale.`; buttons `Cancel`, `Save changes`; toast `Changes saved`; blank price error `Enter a price`; photo button `Change photo`.

- [ ] **Step 1: Write the failing tests**

```jsx
test("edits quantity and prices, sends only changed fields", async () => {
  // select Tapo C246D; click "Add one"; type "4,300" into Selling; click Save changes
  // expect updateProduct called with (4, { product_quantity: 4, product_selling_price: 4300 })
  // expect toast "Changes saved"
});
test("blank price shows error and does not save", async () => { /* clear Purchase → "Enter a price"; updateProduct not called */ });
test("quantity input clamps", async () => { /* type "-2" → 0; "7.9" → 7 */ });
test("server field errors show next to fields and keep edits", async () => {
  // updateProduct rejects ApiError 400 { product_supplier: ["Ensure this field has no more than 100 characters."] }
  // message visible under Supplier; Supplier input still holds typed text
});
test("profit sentence with zero selling price still renders", async () => { /* set selling 0 → "You make -₱3,080 per unit at selling price" */ });
test("switching rows with unsaved changes asks first", async () => { /* edit, click another row → "Discard changes?"; Keep editing stays */ });
test("Change photo uploads the file", async () => { /* userEvent.upload on hidden input → uploadPhoto(4, file) */ });
```

- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement. **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: add product edit panel`

---

### Task 10: Add and delete product

**Files:**
- Modify: `src/components/ProductPanel.jsx`, `src/pages/ProductsPage.jsx`
- Test: `src/components/ProductPanel.new.test.jsx`

**Interfaces:**
- Consumes: `addProduct`, `removeProduct` (Task 5); `ConfirmDialog` (Task 9).
- Produces: `Add product` button opens the panel in `mode="new"` (empty fields, category preset to the active rail category, photo optional); submit label `Add product`, toast `Product added`. Edit mode gains a `Delete product` text button; ConfirmDialog title `Delete <name>?`, body `This removes it from the inventory. It can't be undone.`, confirm `Delete`; toast `Product deleted`; selection moves to the next visible row.

- [ ] **Step 1: Write the failing tests**

```jsx
test("adds a product in the active category", async () => { /* in Fiber cable, Add product, fill name/prices/qty, submit → new row appears in that category, toast "Product added" */ });
test("add without a name shows the server's field error", async () => { /* "This field is required." under Name */ });
test("delete asks, then removes and selects next row", async () => { /* delete Tapo → dialog "Delete Tapo C246D?" → Delete → row gone */ });
```

- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement. **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: add create and delete product`

---

### Task 11: CSV export

**Files:**
- Create: `src/products/exportCsv.js`
- Modify: `src/pages/ProductsPage.jsx` (Export button)
- Test: `src/products/exportCsv.test.js`

**Interfaces:**
- Produces: `toCsv(products) -> string` with header `Product,Description,Category,Supplier,In stock,Purchase,Selling,Wholesale,Margin %` and raw numbers (no ₱, no grouping); `downloadCsv(products, filename = "jujiedso-products-YYYY-MM-DD.csv")`. Export uses the currently visible rows.

- [ ] **Step 1: Write the failing tests**

```js
test("escapes quotes and commas", () => {
  const csv = toCsv([{ ...tapo, product_description: 'Dual-lens, "outdoor"' }]);
  expect(csv.split("\n")[1]).toBe('Tapo C246D,"Dual-lens, ""outdoor""",CCTV,Ardent Network Inc.,3,3080,4200,3700,27');
});
test("starts with a BOM so Excel opens it as UTF-8", () => {
  expect(toCsv([]).startsWith("﻿")).toBe(true);
});
```

- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement (Blob + temporary `<a download>`). **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: export visible products to CSV`

---

### Task 12: Categories page

**Files:**
- Create: `src/pages/CategoriesPage.jsx`, `CategoriesPage.module.css`
- Modify: `src/components/CategoryRail.jsx` (`+ New category` opens the same add form)
- Test: `src/pages/CategoriesPage.test.jsx`

**Interfaces:**
- Consumes: `categories`, `products`, `addCategory`, `renameCategory`, `removeCategory` (Task 5); `ConfirmDialog` (Task 9); `categoryColorVar` (Task 2).
- Produces: a table: colour strip, name (inline rename: `Rename` → input → `Save` / `Cancel`), product count, `Delete`. Add form: label `New category`, button `Add category`, toast `Category added`. Delete dialog: title `Delete <name>?`, body `This also deletes its <n> products. It can't be undone.` (0 products: `It has no products.`), confirm `Delete category`.

- [ ] **Step 1: Write the failing tests**

```jsx
test("adds and renames a category", async () => { /* add "Power" → row; rename to "Power & batteries" → row text updated */ });
test("delete warns with product count, then cascades", async () => {
  // Delete "Passive & connectors" → "This also deletes its 4 products. It can't be undone."
  // confirm → row gone; /products shows 9 products
});
test("blank name is rejected", async () => { /* "Enter a category name" */ });
```

- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement. **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: add categories page`

---

### Task 13: Suppliers page

**Files:**
- Create: `src/pages/SuppliersPage.jsx`, `SuppliersPage.module.css`, `src/products/suppliers.js`
- Test: `src/products/suppliers.test.js`, `src/pages/SuppliersPage.test.jsx`

**Interfaces:**
- Consumes: `products` (Task 5); `formatPeso` (Task 2).
- Produces: `summarizeSuppliers(products) -> { name, productCount, stockValue }[]` sorted by name, grouping on trimmed, case-insensitive supplier name (display the first spelling seen). Page rows link to `/products?supplier=<encoded name>`. Intro line: `Suppliers come from the supplier field on each product.`

- [ ] **Step 1: Write the failing tests**

```js
test("groups case-insensitively and sums stock value", () => {
  const s = summarizeSuppliers([
    { product_supplier: "CVS Trading", product_quantity: 2, product_purchase_price: 10 },
    { product_supplier: " cvs trading", product_quantity: 1, product_purchase_price: 5 },
  ]);
  expect(s).toEqual([{ name: "CVS Trading", productCount: 2, stockValue: 25 }]);
});
```
```jsx
test("clicking a supplier filters products", async () => { /* click "Ardent Network Inc." → /products, heading "Ardent Network Inc." */ });
```

- [ ] **Step 2:** Run — FAIL. **Step 3:** Implement. **Step 4:** Run — PASS.
- [ ] **Step 5: Commit** `feat: add suppliers page`

---

### Task 14: Finish pass — responsive, accessibility, real backend smoke test

**Files:**
- Modify: CSS modules as needed
- Create: `README.md` (run instructions, `VITE_USE_MOCK`, backend asks from the spec)

- [ ] **Step 1:** In the browser at widths 1920, 1440, 1024, 390 px, in both themes, check the spec's Responsive rules and compare against `products-v3.html`. Fix differences.
- [ ] **Step 2:** Keyboard-only pass: Tab reaches every control with a visible ring; rows select with Enter/Space; dialogs trap focus and close on Esc.
- [ ] **Step 3:** Run `npx vitest run` — all PASS. Run `npm run build` — succeeds with no warnings.
- [ ] **Step 4:** If the colleague's DRF endpoints exist: set `VITE_USE_MOCK=false`, run Django on :8000, and verify list, edit, photo upload, add, delete, and category delete against it. If they don't exist yet, record that in README under "Not yet verified against the backend".
- [ ] **Step 5: Commit** `chore: responsive and accessibility pass, add README`
