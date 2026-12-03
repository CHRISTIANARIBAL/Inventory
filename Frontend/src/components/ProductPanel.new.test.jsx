import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { resetMock } from "../api/api.mock";
import { bodyRows, panel, renderApp, rowFor } from "../test/renderApp";

beforeEach(resetMock);

test("adds a product in the active category", async () => {
  renderApp("/products?category=2");
  await screen.findByRole("table");
  await userEvent.click(screen.getAllByRole("button", { name: "Add product" })[0]);
  const p = within(panel());
  expect(p.getByRole("heading", { name: "New product" })).toBeInTheDocument();
  expect(p.getByLabelText("Category")).toHaveDisplayValue("Fiber cable");
  await userEvent.type(p.getByLabelText("Name"), "4-core drop cable");
  await userEvent.type(p.getByLabelText("Purchase"), "4,100");
  await userEvent.type(p.getByLabelText("Selling"), "6,000");
  await userEvent.type(p.getByLabelText("Wholesale"), "5,200");
  await userEvent.click(p.getByRole("button", { name: "Add product" }));
  expect(await screen.findByText("Product added")).toBeInTheDocument();
  expect(bodyRows()).toHaveLength(3);
  expect(rowFor("4-core drop cable")).toHaveAttribute("aria-selected", "true");
});

test("add without a name shows the server's field error", async () => {
  renderApp("/products");
  await screen.findByRole("table");
  await userEvent.click(screen.getAllByRole("button", { name: "Add product" })[0]);
  const p = within(panel());
  for (const label of ["Purchase", "Selling", "Wholesale"]) await userEvent.type(p.getByLabelText(label), "1");
  await userEvent.click(p.getByRole("button", { name: "Add product" }));
  expect(await p.findByText("This field is required.")).toBeInTheDocument();
});

test("Cancel on a new product returns to the selected one", async () => {
  renderApp("/products");
  await screen.findByRole("table");
  await userEvent.click(screen.getAllByRole("button", { name: "Add product" })[0]);
  await userEvent.click(within(panel()).getByRole("button", { name: "Cancel" }));
  expect(within(panel()).getByRole("heading", { name: "Huawei EG8145V5" })).toBeInTheDocument();
});

test("delete asks, then removes and selects next row", async () => {
  renderApp("/products");
  await screen.findByRole("table");
  await userEvent.click(rowFor("Tapo C246D"));
  await userEvent.click(within(panel()).getByRole("button", { name: "Delete product" }));
  const dialog = screen.getByRole("dialog", { name: "Delete Tapo C246D?" });
  expect(dialog).toHaveTextContent("This removes it from the inventory. It can't be undone.");
  await userEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
  expect(await screen.findByText("Product deleted")).toBeInTheDocument();
  await waitFor(() => expect(bodyRows()).toHaveLength(12));
  expect(within(panel()).getByRole("heading", { name: "1-core FTTH drop cable" })).toBeInTheDocument();
});
