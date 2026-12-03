import { sampleProducts } from "../api/sampleData";
import { filterProducts } from "./filters";

const sample = sampleProducts;

test("no filters returns everything", () => {
  expect(filterProducts(sample, {})).toHaveLength(13);
});

test("q matches supplier, case-insensitive", () => {
  const out = filterProducts(sample, { q: "  ardent " });
  expect(out.length).toBeGreaterThan(0);
  expect(out.every((p) => p.product_supplier === "Ardent Network Inc.")).toBe(true);
});

test("q matches name and description", () => {
  expect(filterProducts(sample, { q: "tapo" }).map((p) => p.product_id)).toEqual([4]);
  expect(filterProducts(sample, { q: "pole mount" }).map((p) => p.product_id)).toEqual([7, 8]);
});

test("low + category combine", () => {
  expect(filterProducts(sample, { category: 2, low: true }).map((p) => p.product_name)).toEqual([
    "1-core FTTH drop cable",
    "24-core ADSS cable",
  ]);
});

test("supplier filter is case- and space-insensitive", () => {
  expect(filterProducts(sample, { supplier: " cvs trading" })).toHaveLength(7);
});

test("regex characters in q are literal", () => {
  expect(filterProducts(sample, { q: "(" })).toEqual([]);
  expect(filterProducts(sample, { q: "1:16" }).map((p) => p.product_id)).toEqual([7]);
});
