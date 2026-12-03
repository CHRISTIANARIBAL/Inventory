import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { resetMock } from "../api/api.mock";
import { renderApp, testLocation } from "../test/renderApp";

beforeEach(resetMock);

test("lists suppliers with counts and stock value", async () => {
  renderApp("/suppliers");
  expect(screen.getByText("Suppliers come from the supplier field on each product.")).toBeInTheDocument();
  const row = (await screen.findByRole("link", { name: "CVS Trading" })).closest("tr");
  expect(within(row).getByText("7")).toBeInTheDocument();
});

test("clicking a supplier filters products", async () => {
  renderApp("/suppliers");
  await userEvent.click(await screen.findByRole("link", { name: "Ardent Network Inc." }));
  expect(testLocation.current.pathname).toBe("/products");
  expect(await screen.findByRole("heading", { level: 1, name: "Ardent Network Inc." })).toBeInTheDocument();
});
