import { categoryColorVar, clampQty, formatMargin, formatPeso, isLow, marginPct, parsePeso } from "./config";

test("formatPeso", () => {
  expect(formatPeso(4200)).toBe("₱4,200");
  expect(formatPeso(38500)).toBe("₱38,500");
  expect(formatPeso(18.5)).toBe("₱18.50");
  expect(formatPeso(-3080)).toBe("-₱3,080");
});

test("isLow at the threshold", () => {
  expect(isLow({ product_quantity: 5 })).toBe(true);
  expect(isLow({ product_quantity: 6 })).toBe(false);
});

test("margin", () => {
  const p = { product_selling_price: 4200, product_purchase_price: 3080 };
  expect(marginPct(p)).toBe(27);
  expect(formatMargin(p)).toBe("27%");
  expect(formatMargin({ product_selling_price: 0, product_purchase_price: 10 })).toBe("—");
});

test("category colours cycle after 10", () => {
  expect(categoryColorVar(0)).toBe("var(--cat-0)");
  expect(categoryColorVar(11)).toBe("var(--cat-1)");
});

test("parsePeso", () => {
  expect(parsePeso("4,200")).toBe(4200);
  expect(parsePeso(" 18.50 ")).toBe(18.5);
  expect(parsePeso("")).toBeNull();
  expect(parsePeso("abc")).toBeNull();
});

test("clampQty", () => {
  expect(clampQty("-3")).toBe(0);
  expect(clampQty("4.7")).toBe(4);
  expect(clampQty("x")).toBe(0);
});
