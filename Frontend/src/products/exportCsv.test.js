import { sampleProducts } from "../api/sampleData";
import { csvFilename, toCsv } from "./exportCsv";

const tapo = { ...sampleProducts.find((p) => p.product_id === 4), category_name: "CCTV" };

test("header row", () => {
  expect(toCsv([]).replace("﻿", "").split("\n")[0]).toBe(
    "Product,Description,Category,Supplier,In stock,Purchase,Selling,Wholesale,Margin %"
  );
});

test("escapes quotes and commas", () => {
  const csv = toCsv([{ ...tapo, product_description: 'Dual-lens, "outdoor"' }]);
  expect(csv.split("\n")[1]).toBe('Tapo C246D,"Dual-lens, ""outdoor""",CCTV,Ardent Network Inc.,3,3080,4200,3700,27');
});

test("starts with a BOM so Excel opens it as UTF-8", () => {
  expect(toCsv([]).startsWith("﻿")).toBe(true);
});

test("neutralises cells that Excel would run as formulas", () => {
  const csv = toCsv([{ ...tapo, product_name: "=HYPERLINK(1)" }]);
  expect(csv.split("\n")[1].startsWith("'=HYPERLINK(1)")).toBe(true);
});

test("zero selling price exports an empty margin", () => {
  const csv = toCsv([{ ...tapo, product_selling_price: 0 }]);
  expect(csv.split("\n")[1].endsWith(",3700,")).toBe(true);
});

test("filename uses today's date", () => {
  expect(csvFilename(new Date(2026, 11, 3))).toBe("jujiedso-products-2026-12-03.csv");
});
