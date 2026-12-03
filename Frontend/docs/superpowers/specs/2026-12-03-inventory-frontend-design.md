# JUJIEDSO Inventory — Frontend Design

Date: 2026-12-03
Owner: frontend (this repo). Backend: colleague's Django app, github.com/CHRISTIANARIBAL/Inventory (branch `master`, app `inventory`).

## Intent and why

JUJIEDSO Corporation is a small fiber ISP in Aurora, Zamboanga del Sur. Office staff need a web app to see and maintain what's in stock: ONTs and routers, fiber cable, NAP boxes and connectors, CCTV, core network gear, tools. The work is split: the user builds the frontend as a standalone React app; a colleague builds the backend in Django. The frontend must read and write the colleague's real data models, not invent its own.

The user cares strongly about the look: it must not read as AI-generated, and must be easy on the eyes for long use. That direction was settled with a clickable mockup (see Visual design).

## Goals (v1)

1. **Products screen** — the approved mockup made real, against the backend:
   - Category rail on the left (All products + each category with its count), "+ New category".
   - Table: product (photo thumbnail, name, description), category (wide screens only), supplier, in stock, purchase, selling, wholesale, margin %.
   - Summary sentence under the title: "13 products in 6 categories. 5 running low." — "running low" filters the table to low-stock items; "Show everything" clears it.
   - Clicking a row (or Enter/Space on a focused row) opens it in the right-hand edit panel: photo (with Change photo), name, category, description, in-stock stepper (− / +), purchase / selling / wholesale prices, a profit sentence ("You make ₱1,120 per unit at selling price, ₱620 at wholesale."), supplier, category select, Cancel / Save changes.
   - Add product (same panel, empty), delete product (from the panel, with a confirm step).
   - Search box in the top bar filters by product name, description or supplier.
   - Footer: "Showing X of Y" and stock value at purchase price (Σ qty × purchase price of visible rows).
   - Export: downloads the visible rows as CSV.
2. **Categories screen** — list, add, rename, delete categories. Delete warns that the backend cascades: deleting a category deletes its products (`on_delete=CASCADE`). Show how many products would go.
3. **Suppliers screen** — read-only list derived from products (supplier is a text field on Product, not a table): supplier name, number of products, stock value. Clicking one filters the Products screen to that supplier.
4. **Light / dark mode** toggle in the top bar, remembered in `localStorage`, first visit follows the OS setting.
5. **Sample-data mode** so the app is fully usable before the backend API exists (see Data layer).

## Non-goals (v1)

- Purchase orders, receiving, serial/MAC tracking, field vans, RMA, the printed PO with red branding. The backend has no models for these yet. The "Purchase orders" tab is shown greyed out with a "Not in the backend yet" tooltip.
- Login. Deferred until the colleague decides auth; v1 assumes the API is open in development. The top-bar initials avatar is static.
- Mobile-first field use. The layout must not break on a phone (see Responsive), but v1 is designed for office desktops.
- Multi-warehouse / locations.
- Production hosting. v1 runs on the Vite dev server against Django on localhost; how the built app is served (by Django, or separately) is decided with login.

## Anti-goals

- Anything that reads as a generic AI dashboard: rows of identical KPI cards, ALL-CAPS labels, neon accents on navy, gradient washes, cream + serif. The user rejected the "NOC Night" option for exactly this.
- Harsh contrast: no pure white page background in light mode, no pure black in dark mode.
- Pulling in a UI kit or Tailwind. The user explicitly wants plain React + plain CSS.

## Constraints

- **Stack (decided by the user):** React 19 + Vite, JavaScript (JSX), React Router, plain CSS (global tokens file + CSS Modules), plain `fetch()`. No Tailwind, no component/UI libraries, no icon library, no data-fetching library.
- **Backend is Django 6.1 + SQLite**, models as they are today:
  - `Category { category_id, category_name }`
  - `Product { product_id, product_name, product_image (ImageField, currently required), product_description, product_quantity (int), product_category (FK → Category, CASCADE), product_selling_price, product_purchase_price, product_wholesale_price (floats), product_supplier (char 100) }`
  - Media served at `/media/`.
- Currency is Philippine peso, shown as `₱4,200` (en-PH grouping, no decimals unless non-zero cents).

## Approaches considered

| Approach | Trade-off | Outcome |
|---|---|---|
| **A. Standalone React (Vite) app + Django REST API** | Clean ownership split (frontend repo vs backend repo); live UI is natural in React; colleague must add DRF endpoints | **Chosen** by the user |
| B. Django templates inside the backend repo | Nothing new for the backend; but both people edit one repo and the live edit panel/filters get clumsy | Rejected |
| C. Django templates + HTMX | Livelier than B without a separate app; still one shared repo and a new pattern to learn | Rejected |

## API contract (agreed shape, colleague implements)

Built with Django REST Framework `ModelViewSet`s. Field names are the model's own, unchanged.

| Action | Call | Notes |
|---|---|---|
| List products | `GET /api/products/` | Optional `?category=<id>`. Each item also includes read-only `category_name`. `product_image` is an absolute URL or `null`. |
| Get one | `GET /api/products/<id>/` | |
| Create | `POST /api/products/` | `multipart/form-data` when a photo is included, else JSON |
| Update | `PATCH /api/products/<id>/` | Partial; photo change is a multipart PATCH with `product_image` |
| Delete | `DELETE /api/products/<id>/` | 204 |
| List categories | `GET /api/categories/` | |
| Create / rename / delete category | `POST /api/categories/`, `PATCH /api/categories/<id>/`, `DELETE /api/categories/<id>/` | |

Lists are unpaginated in v1 (catalogue is small). Validation errors come back as DRF's default `{ "field": ["message"] }`, shown next to the matching field.

**Backend asks (to send the colleague):**
1. Add `djangorestframework` and `django-cors-headers`; expose the endpoints above.
2. Make `product_image` optional (`blank=True, null=True`) — otherwise "Add product" without a photo fails.
3. Serve media in development (`static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)`).
4. Later, not v1: a per-product reorder level; serial/MAC and purchase-order models.
5. Bug: `views.py` sets `categories = Product.objects.all()`; should be `Category.objects.all()`.

## Data layer

- `src/api.js` is the only module that calls `fetch`. It exports named functions (`listProducts`, `getProduct`, `createProduct`, `updateProduct`, `uploadPhoto`, `deleteProduct`, `listCategories`, `createCategory`, `renameCategory`, `deleteCategory`). It adds `credentials: "include"`, the `X-CSRFToken` header from the `csrftoken` cookie, JSON vs FormData handling, and turns non-2xx responses into `Error`s carrying DRF's field errors.
- **Sample-data mode:** `src/api.mock.js` exports the same functions backed by in-memory data (the 13 products and 6 categories from the mockup), with a short artificial delay. `VITE_USE_MOCK=true` in `.env.development` selects it; pages never import either file directly, only `src/api/index.js`, which picks one.
- Vite dev server proxies `/api` and `/media` to `http://localhost:8000`, so the browser sees one origin.
- Search, category, supplier and low-stock filters run in the browser over the loaded list (the catalogue is small); the active filters are kept in the URL query string so a filtered view can be bookmarked and the Suppliers screen can link to `/products?supplier=…`.
- State: plain React state + context. A `ProductsContext` holds products and categories, loaded once and updated in place after each successful save. No global store library.

## Low stock rule

The backend has no reorder level, so v1 uses one constant: **quantity ≤ 5 is "Low"**, defined once in `src/config.js`. When the backend adds a per-product reorder level, the rule switches to `quantity <= reorder_level`.

## Category colours

Categories are coloured from the fiber-optic TIA-598 colour code, assigned by position in category order (by `category_id`): blue, orange, green, brown, slate, violet, red, yellow, rose, aqua — cycling after 10. White and black from the code are skipped (they vanish on one theme or the other). Each colour has a light and a dark value (the mockup defines the first six; the builder tunes the rest to match). Colours appear only as a thin strip: on the row thumbnail, in the category rail, and in the detail panel.

## Visual design

Reference: the approved mockup `.superpowers/brainstorm/1076-1796272687/content/products-v3.html` — match it. Key tokens:

| Token | Light | Dark |
|---|---|---|
| page | `#EDEFEE` | `#1C2227` |
| surface | `#FBFBFA` | `#232A30` |
| ink / ink-2 / ink-3 | `#22303A` / `#5B6770` / `#86919A` | `#DCE2E5` / `#A4AFB6` / `#7C878F` |
| line / line-2 | `#DCE0DF` / `#E8EBEA` | `#333D44` / `#2C353B` |
| action / hover | `#275D8C` / `#1F4D75` | `#4F86B5` / `#5E93C0` |
| selected row | `#E6EEF5` | `#2B3947` |
| low text / bg | `#9A5B00` / `#FBEFD9` | `#E2B66A` / amber 14% |

- Font: Atkinson Hyperlegible Next (400/500/600/700), one family for everything; numbers right-aligned with tabular figures.
- Sentence case everywhere. No all-caps labels, no middle-dot meta strings, no arrows on buttons.
- Radii: 7px controls, 9px table and panels. No drop shadows.
- Margin % = (selling − purchase) ÷ selling, rounded to a whole percent.
- Motion: none on load; only feedback to actions (panel content swap, save confirmation).
- Copy: plain verbs. The button says "Save changes" and the confirmation says "Changes saved". Errors say what failed and what to do.
- Tokens live in `src/styles/tokens.css` as CSS variables on `:root` and `:root[data-theme="dark"]`.

## Responsive

- ≥1700px: three columns (rail, table with Category column, detail panel).
- 1180–1700px: Category column hidden.
- 760–1180px: rail + table; detail panel drops below the table.
- <760px: rail becomes a horizontal scrolling chip row; search, Category, Purchase and Margin columns hidden.

## Accessibility floor

Visible focus ring on everything; rows keyboard-selectable; form fields labelled; colour is never the only signal (Low has a text tag); contrast AA in both themes; respects `prefers-reduced-motion`.

## Folder layout

```
src/
  main.jsx, App.jsx            router + theme + providers
  api/index.js                 picks real or mock
  api/api.js                   real fetch calls
  api/api.mock.js              sample data
  config.js                    LOW_STOCK = 5, currency formatter
  context/ProductsContext.jsx
  pages/ProductsPage.jsx, CategoriesPage.jsx, SuppliersPage.jsx
  components/                  TopBar, CategoryRail, ProductTable, ProductPanel,
                               Stepper, PesoInput, ThemeToggle, ConfirmDialog, icons/
  styles/tokens.css, global.css (+ *.module.css next to components)
```

## Error and empty states

- API unreachable: a banner above the table — "Can't reach the inventory server. Check that Django is running on port 8000, then reload." with a Retry button.
- Save failure: field-level messages from DRF; panel keeps the user's edits.
- Empty category: "No products here yet. Add one to start tracking stock for this category." with an Add product button.
- No search results: "No products match "<query>"." with Clear search.

## Left to the builder

- Exact component boundaries and file names beyond the layout above.
- Unsaved-changes handling when switching rows (suggest: confirm before discarding).
- CSV column order and filename.
- Test setup (Vitest + React Testing Library is fine; they're dev-only and don't violate the no-UI-library rule).
- Whether the edit panel saves on blur or only on "Save changes" (mockup shows explicit Save — prefer that).
