import { useState } from "react";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { makeRoutes } from "./routes";

export default function App() {
  // Data router: needed for useBlocker (the unsaved-changes guard).
  const [router] = useState(() => createBrowserRouter(makeRoutes()));
  return <RouterProvider router={router} />;
}
