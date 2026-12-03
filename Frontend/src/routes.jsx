import { Navigate, Outlet } from "react-router-dom";
import { ToastProvider } from "./components/Toast";
import TopBar from "./components/TopBar";
import { ProductsProvider } from "./context/ProductsContext";
import CategoriesPage from "./pages/CategoriesPage";
import ProductsPage from "./pages/ProductsPage";
import SuppliersPage from "./pages/SuppliersPage";

function Layout({ withTopBar = true, extra = null }) {
  return (
    <ToastProvider>
      <ProductsProvider>
        {withTopBar && <TopBar />}
        {extra}
        <Outlet />
      </ProductsProvider>
    </ToastProvider>
  );
}

/** Route table shared by the app and tests. */
export function makeRoutes({ withTopBar = true, extra = null } = {}) {
  return [
    {
      element: <Layout withTopBar={withTopBar} extra={extra} />,
      children: [
        { path: "/", element: <Navigate to="/products" replace /> },
        { path: "/products", element: <ProductsPage /> },
        { path: "/categories", element: <CategoriesPage /> },
        { path: "/suppliers", element: <SuppliersPage /> },
        { path: "*", element: <Navigate to="/products" replace /> },
      ],
    },
  ];
}
