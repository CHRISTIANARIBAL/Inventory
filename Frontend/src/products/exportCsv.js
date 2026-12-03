import { marginPct } from "../config";

const HEADER = ["Product", "Description", "Category", "Supplier", "In stock", "Purchase", "Selling", "Wholesale", "Margin %"];

function cell(value) {
  let text = value === null || value === undefined ? "" : String(value);
  // Stop spreadsheet apps from treating text as a formula.
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(products) {
  const rows = products.map((p) => [
    p.product_name,
    p.product_description,
    p.category_name,
    p.product_supplier,
    p.product_quantity,
    p.product_purchase_price,
    p.product_selling_price,
    p.product_wholesale_price,
    marginPct(p),
  ]);
  return "﻿" + [HEADER, ...rows].map((r) => r.map(cell).join(",")).join("\n");
}

export function csvFilename(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `jujiedso-products-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.csv`;
}

export function downloadCsv(products, filename = csvFilename()) {
  const url = URL.createObjectURL(new Blob([toCsv(products)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
