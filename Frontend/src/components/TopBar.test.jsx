import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import TopBar from "./TopBar";

let location;
function LocationProbe() {
  location = useLocation();
  return null;
}

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <TopBar />
      <Routes>
        <Route path="*" element={<LocationProbe />} />
      </Routes>
    </MemoryRouter>
  );
}

test("typing in search sets ?q on /products", async () => {
  renderAt("/products");
  await userEvent.type(screen.getByRole("searchbox", { name: "Search products or suppliers" }), "ont");
  expect(location.pathname).toBe("/products");
  expect(new URLSearchParams(location.search).get("q")).toBe("ont");
});

test("searching from another page goes to products", async () => {
  renderAt("/categories");
  await userEvent.type(screen.getByRole("searchbox", { name: "Search products or suppliers" }), "n");
  expect(location.pathname).toBe("/products");
  expect(new URLSearchParams(location.search).get("q")).toBe("n");
});

test("clearing search removes q but keeps other filters", async () => {
  renderAt("/products?category=2&q=a");
  await userEvent.clear(screen.getByRole("searchbox", { name: "Search products or suppliers" }));
  const params = new URLSearchParams(location.search);
  expect(params.has("q")).toBe(false);
  expect(params.get("category")).toBe("2");
});
