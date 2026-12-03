import { sampleProducts } from "../api/sampleData";
import { summarizeSuppliers } from "./suppliers";

test("groups case-insensitively and sums stock value", () => {
  const s = summarizeSuppliers([
    { product_supplier: "CVS Trading", product_quantity: 2, product_purchase_price: 10 },
    { product_supplier: " cvs trading", product_quantity: 1, product_purchase_price: 5 },
  ]);
  expect(s).toEqual([{ name: "CVS Trading", productCount: 2, stockValue: 25 }]);
});

test("sorted by name, blank supplier grouped last as 'No supplier'", () => {
  const s = summarizeSuppliers([
    ...sampleProducts,
    { product_supplier: "  ", product_quantity: 1, product_purchase_price: 1 },
  ]);
  expect(s.map((x) => x.name)).toEqual(["Ardent Network Inc.", "CVS Trading", "No supplier"]);
});
