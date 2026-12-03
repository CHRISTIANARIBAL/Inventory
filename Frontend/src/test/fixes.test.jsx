// Tests added for the final-review fix pass.
import { readFileSync } from "node:fs";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { resetMock } from "../api/api.mock";
import { parsePeso } from "../config";
import { bodyRows, panel, renderApp, rowFor } from "./renderApp";

beforeEach(resetMock);

async function openTapo() {
  renderApp("/products");
  await screen.findByRole("table");
  await userEvent.click(rowFor("Tapo C246D"));
  return within(panel());
}

test("changing category in the rail with unsaved edits asks first", async () => {
  const p = await openTapo();
  await userEvent.click(p.getByRole("button", { name: "Add one" }));
  const rail = screen.getByRole("navigation", { name: "Categories" });
  await userEvent.click(within(rail).getByRole("button", { name: /Fiber cable/ }));
  const dialog = screen.getByRole("dialog", { name: "Discard changes?" });
  await userEvent.click(within(dialog).getByRole("button", { name: "Keep editing" }));
  expect(screen.getByRole("heading", { level: 1, name: "All products" })).toBeInTheDocument();
  expect(within(panel()).getByLabelText("Quantity in stock")).toHaveValue("4");
});

test("discarding lets the category change go through", async () => {
  const p = await openTapo();
  await userEvent.click(p.getByRole("button", { name: "Add one" }));
  const rail = screen.getByRole("navigation", { name: "Categories" });
  await userEvent.click(within(rail).getByRole("button", { name: /Fiber cable/ }));
  await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Discard" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Fiber cable" })).toBeInTheDocument();
});

test("a typed quantity counts as unsaved before leaving the field", async () => {
  const p = await openTapo();
  const qty = p.getByLabelText("Quantity in stock");
  await userEvent.clear(qty);
  await userEvent.type(qty, "12");
  await userEvent.click(rowFor("ZTE F670L"));
  expect(screen.getByRole("dialog", { name: "Discard changes?" })).toBeInTheDocument();
});

test("a new product hidden by the current filters is still shown", async () => {
  renderApp("/products?category=2&low=1");
  await screen.findByRole("table");
  await userEvent.click(screen.getAllByRole("button", { name: "Add product" })[0]);
  const p = within(panel());
  await userEvent.type(p.getByLabelText("Name"), "Fiber patch panel");
  const qty = p.getByLabelText("Quantity in stock");
  await userEvent.clear(qty);
  await userEvent.type(qty, "10");
  for (const label of ["Purchase", "Selling", "Wholesale"]) await userEvent.type(p.getByLabelText(label), "100");
  await userEvent.selectOptions(p.getByLabelText("Category"), "3"); // Passive & connectors
  await userEvent.click(p.getByRole("button", { name: "Add product" }));
  await waitFor(() => expect(rowFor("Fiber patch panel")).toHaveAttribute("aria-selected", "true"));
  expect(screen.getByRole("heading", { level: 1, name: "Passive & connectors" })).toBeInTheDocument();
  expect(bodyRows()).toHaveLength(5);
});

test("negative prices are rejected", () => {
  expect(parsePeso("-5")).toBeNull();
});

// --- contrast of button text in both themes (WCAG AA, 4.5:1) ---
function tokens(selector) {
  const css = readFileSync("src/styles/tokens.css", "utf8");
  const block = css.slice(css.indexOf(selector + " {"));
  const body = block.slice(0, block.indexOf("}"));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
}
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test.each([":root", ':root[data-theme="dark"]'])("button text meets AA in %s", (selector) => {
  const t = { ...tokens(":root"), ...tokens(selector) };
  expect(contrast(t["on-action"], t["action-fill"])).toBeGreaterThanOrEqual(4.5);
  expect(contrast(t["on-action"], t["action-fill-hover"])).toBeGreaterThanOrEqual(4.5);
  expect(contrast(t["on-action"], t["danger-fill"])).toBeGreaterThanOrEqual(4.5);
});
