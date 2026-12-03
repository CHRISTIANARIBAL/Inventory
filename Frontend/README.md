# JUJIEDSO Inventory — Frontend

React app for JUJIEDSO's ISP stock: products, categories and suppliers, with light and dark mode.
The backend is a separate Django project (github.com/CHRISTIANARIBAL/Inventory).

## Run it

You need Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # tests in watch mode (npx vitest run for a single run)
npm run build      # production build into dist/
```

## Sample data or the real backend

`.env.development` decides where data comes from:

| Setting | What happens |
|---|---|
| `VITE_USE_MOCK=true` (default) | The app uses built-in sample data (13 products, 6 categories). Changes last until you reload. |
| `VITE_USE_MOCK=false` | The app calls Django on `http://localhost:8000` through Vite's proxy (`/api` and `/media`). |

Restart `npm run dev` after changing it.

## What the backend needs to provide

All requests go through `src/api/api.js`. It expects Django REST Framework endpoints using the model's own field names:

| Action | Call |
|---|---|
| List / create products | `GET` / `POST /api/products/` (each product also includes read-only `category_name`) |
| Read / edit / delete a product | `GET` / `PATCH` / `DELETE /api/products/<id>/` (photo: multipart `PATCH` with `product_image`) |
| List / create categories | `GET` / `POST /api/categories/` |
| Rename / delete a category | `PATCH` / `DELETE /api/categories/<id>/` |

Requests send the `csrftoken` cookie value as `X-CSRFToken` and include cookies.

Asks for the backend:

1. Add `djangorestframework` and `django-cors-headers` and expose the endpoints above.
2. Make `product_image` optional (`blank=True, null=True`), or adding a product without a photo fails.
3. Serve media in development (`static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)`).
4. Later: a per-product reorder level (the app treats 5 or fewer as low for now), serial/MAC tracking, purchase orders.
5. Bug in `inventory/views.py`: `categories = Product.objects.all()` should be `Category.objects.all()`.

## Not yet verified against the backend

The Django API doesn't exist yet, so everything has only been tested on sample data. When it's ready, set `VITE_USE_MOCK=false` and check: listing, editing, photo upload, adding, deleting a product, and deleting a category.

## Where things are

```
src/api/            api.js (real fetch calls), api.mock.js + sampleData.js, index.js (picks one)
src/config.js       low-stock rule, peso and margin formatting, category colours
src/context/        ProductsContext: products + categories shared by all pages
src/products/       filters, URL filter state, CSV export, supplier summary
src/pages/          Products, Categories, Suppliers
src/components/     top bar, category rail, table, edit panel, dialogs, icons
src/styles/         tokens.css (light/dark colours), global.css
docs/superpowers/   design spec and build plan
```
