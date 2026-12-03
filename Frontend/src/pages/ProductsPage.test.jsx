import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as api from "../api";
import { ApiError } from "../api/api";
import { resetMock } from "../api/api.mock";
import { bodyRows, renderApp, rowFor } from "../test/renderApp";

const renderAt = (path = "/products") => renderApp(path);

beforeEach(() => {
  resetMock();
  vi.restoreAllMocks();
});

test("summary, low filter and clear", async () => {
  renderAt();
  expect(await screen.findByText(/13 products in 6 categories\./)).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "5 running low" }));
  expect(bodyRows()).toHaveLength(5);
  expect(screen.getByText(/Showing the 5 running low\./)).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Show everything" }));
  expect(bodyRows()).toHaveLength(13);
});

test("category rail filters and shows counts", async () => {
  renderAt();
  await screen.findByRole("table");
  const rail = screen.getByRole("navigation", { name: "Categories" });
  await userEvent.click(within(rail).getByRole("button", { name: /Fiber cable\s*2/ }));
  expect(screen.getByRole("heading", { level: 1, name: "Fiber cable" })).toBeInTheDocument();
  expect(bodyRows()).toHaveLength(2);
  expect(screen.getByText(/^2 products\./)).toBeInTheDocument();
});

test("row is keyboard selectable", async () => {
  renderAt();
  await screen.findByText("ZTE F670L");
  rowFor("ZTE F670L").focus();
  await userEvent.keyboard("{Enter}");
  expect(rowFor("ZTE F670L")).toHaveAttribute("aria-selected", "true");
});

test("Low tag has text, not just colour", async () => {
  renderAt();
  await screen.findByText("Tapo C246D");
  expect(within(rowFor("Tapo C246D")).getByText("Low")).toBeInTheDocument();
  expect(within(rowFor("ZTE F670L")).queryByText("Low")).toBeNull();
});

test("null image shows the icon placeholder, no img", async () => {
  renderAt();
  await screen.findByText("Tapo C246D");
  expect(within(rowFor("Tapo C246D")).queryByRole("img")).toBeNull();
  expect(rowFor("Tapo C246D").querySelector("svg")).not.toBeNull();
});

test("a product with a photo shows it", async () => {
  await api.updateProduct(4, { product_image: "/media/product_images/tapo.jpg" });
  renderAt();
  await screen.findByText("Tapo C246D");
  expect(within(rowFor("Tapo C246D")).getByRole("img", { name: "Tapo C246D" })).toHaveAttribute(
    "src",
    "/media/product_images/tapo.jpg"
  );
});

test("prices, margin and footer stock value", async () => {
  renderAt("/products?category=4");
  await screen.findByRole("table");
  const row = rowFor("Tapo C246D");
  expect(within(row).getByText("₱3,080")).toBeInTheDocument();
  expect(within(row).getByText("₱4,200")).toBeInTheDocument();
  expect(within(row).getByText("27%")).toBeInTheDocument();
  expect(screen.getByText("Showing 1 of 13")).toBeInTheDocument();
  expect(screen.getByText("₱9,240")).toBeInTheDocument();
});

test("search with no match shows a clear-search message", async () => {
  renderAt("/products?q=zzz");
  expect(await screen.findByText('No products match "zzz".')).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(bodyRows()).toHaveLength(13);
});

test("empty category invites adding a product", async () => {
  await api.createCategory("Power");
  renderAt("/products?category=7");
  expect(
    await screen.findByText("No products here yet. Add one to start tracking stock for this category.")
  ).toBeInTheDocument();
});

test("supplier filter shows supplier name as title", async () => {
  renderAt("/products?supplier=CVS%20Trading");
  expect(await screen.findByRole("heading", { level: 1, name: "CVS Trading" })).toBeInTheDocument();
  expect(bodyRows()).toHaveLength(7);
});

test("server down banner retries", async () => {
  vi.spyOn(api, "listProducts").mockRejectedValueOnce(new ApiError("down", 0));
  renderAt();
  expect(
    await screen.findByText(
      "Can't reach the inventory server. Check that Django is running on port 8000, then reload."
    )
  ).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Retry" }));
  await waitFor(() => expect(bodyRows()).toHaveLength(13));
});
