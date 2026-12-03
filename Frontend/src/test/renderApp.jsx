import { render, screen, within } from "@testing-library/react";
import { RouterProvider, createMemoryRouter, useLocation } from "react-router-dom";
import { makeRoutes } from "../routes";

export const testLocation = { current: null };
function LocationProbe() {
  testLocation.current = useLocation();
  return null;
}

/** Render the real pages with all providers at a given URL (no top bar). */
export function renderApp(path = "/products") {
  const router = createMemoryRouter(makeRoutes({ withTopBar: false, extra: <LocationProbe /> }), {
    initialEntries: [path],
  });
  return render(<RouterProvider router={router} />);
}

export const table = () => screen.getByRole("table");
export const bodyRows = () => within(table()).getAllByRole("row").slice(1);
export const rowFor = (name) => within(table()).getByText(name).closest("tr");
export const panel = () => screen.getByRole("complementary", { name: "Product details" });
