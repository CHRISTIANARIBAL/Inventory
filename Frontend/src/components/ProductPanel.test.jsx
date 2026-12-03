import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as api from "../api";
import { ApiError } from "../api/api";
import { resetMock } from "../api/api.mock";
import { panel, renderApp, rowFor } from "../test/renderApp";

beforeEach(() => {
  resetMock();
  vi.restoreAllMocks();
});

async function openTapo() {
  renderApp("/products");
  await screen.findByRole("table");
  await userEvent.click(rowFor("Tapo C246D"));
  await within(panel()).findByRole("heading", { name: "Tapo C246D" });
  return within(panel());
}

test("edits quantity and prices, sends only changed fields", async () => {
  const spy = vi.spyOn(api, "updateProduct");
  const p = await openTapo();
  await userEvent.click(p.getByRole("button", { name: "Add one" }));
  const selling = p.getByLabelText("Selling");
  await userEvent.clear(selling);
  await userEvent.type(selling, "4,300");
  await userEvent.click(p.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(spy).toHaveBeenCalledWith(4, { product_quantity: 4, product_selling_price: 4300 }));
  expect(await screen.findByText("Changes saved")).toBeInTheDocument();
});

test("blank price shows error and does not save", async () => {
  const spy = vi.spyOn(api, "updateProduct");
  const p = await openTapo();
  await userEvent.clear(p.getByLabelText("Purchase"));
  await userEvent.click(p.getByRole("button", { name: "Save changes" }));
  expect(p.getByText("Enter a price")).toBeInTheDocument();
  expect(spy).not.toHaveBeenCalled();
});

test("quantity input clamps", async () => {
  const p = await openTapo();
  const qty = p.getByLabelText("Quantity in stock");
  await userEvent.clear(qty);
  await userEvent.type(qty, "-2");
  await userEvent.tab();
  expect(qty).toHaveValue("0");
  await userEvent.clear(qty);
  await userEvent.type(qty, "7.9");
  await userEvent.tab();
  expect(qty).toHaveValue("7");
});

test("server field errors show next to fields and keep edits", async () => {
  vi.spyOn(api, "updateProduct").mockRejectedValueOnce(
    new ApiError("Invalid data", 400, { product_supplier: ["Ensure this field has no more than 100 characters."] })
  );
  const p = await openTapo();
  const supplier = p.getByLabelText("Supplier");
  await userEvent.clear(supplier);
  await userEvent.type(supplier, "Very long supplier");
  await userEvent.click(p.getByRole("button", { name: "Save changes" }));
  expect(await p.findByText("Ensure this field has no more than 100 characters.")).toBeInTheDocument();
  expect(supplier).toHaveValue("Very long supplier");
});

test("profit sentence with zero selling price still renders", async () => {
  const p = await openTapo();
  const selling = p.getByLabelText("Selling");
  await userEvent.clear(selling);
  await userEvent.type(selling, "0");
  expect(p.getByText(/You make/)).toHaveTextContent("You make -₱3,080 per unit at selling price, ₱620 at wholesale.");
});

test("switching rows with unsaved changes asks first", async () => {
  const p = await openTapo();
  await userEvent.click(p.getByRole("button", { name: "Add one" }));
  await userEvent.click(rowFor("ZTE F670L"));
  const dialog = screen.getByRole("dialog", { name: "Discard changes?" });
  await userEvent.click(within(dialog).getByRole("button", { name: "Keep editing" }));
  expect(within(panel()).getByRole("heading", { name: "Tapo C246D" })).toBeInTheDocument();
  await userEvent.click(rowFor("ZTE F670L"));
  await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Discard" }));
  expect(within(panel()).getByRole("heading", { name: "ZTE F670L" })).toBeInTheDocument();
});

test("Change photo uploads the file", async () => {
  const spy = vi.spyOn(api, "uploadPhoto");
  globalThis.URL.createObjectURL ??= () => "blob:test";
  const p = await openTapo();
  const file = new File(["x"], "tapo.jpg", { type: "image/jpeg" });
  await userEvent.upload(p.getByLabelText("Change photo"), file);
  await waitFor(() => expect(spy).toHaveBeenCalledWith(4, file));
});

test("Cancel restores the saved values", async () => {
  const p = await openTapo();
  await userEvent.click(p.getByRole("button", { name: "Add one" }));
  await userEvent.click(p.getByRole("button", { name: "Cancel" }));
  expect(p.getByLabelText("Quantity in stock")).toHaveValue("3");
});
