import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { resetMock } from "../api/api.mock";
import { renderApp, testLocation } from "../test/renderApp";

beforeEach(resetMock);

const rowNamed = (name) => screen.getByRole("cell", { name }).closest("tr");

test("lists categories with product counts", async () => {
  renderApp("/categories");
  expect(await screen.findByRole("heading", { level: 1, name: "Categories" })).toBeInTheDocument();
  await screen.findByRole("cell", { name: "Passive & connectors" });
  expect(within(rowNamed("Passive & connectors")).getByText("4")).toBeInTheDocument();
});

test("adds and renames a category", async () => {
  renderApp("/categories");
  await screen.findByRole("cell", { name: "CCTV" });
  await userEvent.type(screen.getByLabelText("New category"), "Power");
  await userEvent.click(screen.getByRole("button", { name: "Add category" }));
  expect(await screen.findByText("Category added")).toBeInTheDocument();
  await userEvent.click(within(rowNamed("Power")).getByRole("button", { name: "Rename" }));
  const input = screen.getByLabelText("Rename Power");
  await userEvent.clear(input);
  await userEvent.type(input, "Power & batteries");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByRole("cell", { name: "Power & batteries" })).toBeInTheDocument();
});

test("delete warns with product count, then cascades", async () => {
  renderApp("/categories");
  await screen.findByRole("cell", { name: "Passive & connectors" });
  await userEvent.click(within(rowNamed("Passive & connectors")).getByRole("button", { name: "Delete" }));
  const dialog = screen.getByRole("dialog", { name: "Delete Passive & connectors?" });
  expect(dialog).toHaveTextContent("This also deletes its 4 products. It can't be undone.");
  await userEvent.click(within(dialog).getByRole("button", { name: "Delete category" }));
  expect(await screen.findByText("Category deleted")).toBeInTheDocument();
  expect(screen.queryByRole("cell", { name: "Passive & connectors" })).toBeNull();
});

test("deleting an empty category says so", async () => {
  renderApp("/categories");
  await screen.findByRole("cell", { name: "CCTV" });
  await userEvent.type(screen.getByLabelText("New category"), "Spare");
  await userEvent.click(screen.getByRole("button", { name: "Add category" }));
  await userEvent.click(within(await screen.findByRole("row", { name: /Spare/ })).getByRole("button", { name: "Delete" }));
  expect(screen.getByRole("dialog")).toHaveTextContent("It has no products.");
});

test("blank name is rejected", async () => {
  renderApp("/categories");
  await screen.findByRole("cell", { name: "CCTV" });
  await userEvent.click(screen.getByRole("button", { name: "Add category" }));
  expect(screen.getByText("Enter a category name")).toBeInTheDocument();
});

test("+ New category on the products page opens the add form", async () => {
  renderApp("/products");
  await screen.findByRole("table");
  await userEvent.click(screen.getByRole("button", { name: "+ New category" }));
  expect(testLocation.current.pathname).toBe("/categories");
  expect(await screen.findByLabelText("New category")).toHaveFocus();
});
