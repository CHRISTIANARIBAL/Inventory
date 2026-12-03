import { act, render } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { sampleCategories, sampleProducts } from "../api/sampleData";
import { useProductFilters } from "./useProductFilters";

let hook;
let location;
function Probe() {
  hook = useProductFilters(sampleCategories, sampleProducts);
  location = useLocation();
  return null;
}
const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Probe />
    </MemoryRouter>
  );

test("reads filters from the URL", () => {
  renderAt("/products?category=2&q=drop&low=1");
  expect(hook.filters).toEqual({ category: 2, supplier: null, q: "drop", low: true });
});

test("unknown category in URL falls back to all", () => {
  renderAt("/products?category=99");
  expect(hook.filters.category).toBeNull();
});

test("unknown supplier in URL falls back to all", () => {
  renderAt("/products?supplier=Nobody%20Inc.");
  expect(hook.filters.supplier).toBeNull();
});

test("setLow writes low=1 and keeps q", () => {
  renderAt("/products?q=nap");
  act(() => hook.setLow(true));
  const params = new URLSearchParams(location.search);
  expect(params.get("q")).toBe("nap");
  expect(params.get("low")).toBe("1");
});

test("setCategory clears the low filter and supplier", () => {
  renderAt("/products?low=1&supplier=CVS%20Trading");
  act(() => hook.setCategory(3));
  expect(location.search).toBe("?category=3");
});

test("clearAll empties the query", () => {
  renderAt("/products?category=2&q=x&low=1");
  act(() => hook.clearAll());
  expect(location.search).toBe("");
});
