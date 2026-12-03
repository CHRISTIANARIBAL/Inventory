import { act, render, screen, waitFor } from "@testing-library/react";
import * as api from "../api";
import { resetMock } from "../api/api.mock";
import { ApiError } from "../api/api";
import { ProductsProvider, useProducts } from "./ProductsContext";

let ctx;
function Probe() {
  ctx = useProducts();
  return <div data-testid="status">{ctx.status}</div>;
}
const setup = () => render(<ProductsProvider><Probe /></ProductsProvider>);
const qtyOf = (id) => ctx.products.find((p) => p.product_id === id).product_quantity;

beforeEach(() => {
  resetMock();
  vi.restoreAllMocks();
});

test("loads then exposes data", async () => {
  setup();
  expect(screen.getByTestId("status")).toHaveTextContent("loading");
  await waitFor(() => expect(screen.getByTestId("status")).toHaveTextContent("ready"));
  expect(ctx.products).toHaveLength(13);
  expect(ctx.categories.map((c) => c.category_id)).toEqual([1, 2, 3, 4, 5, 6]);
});

test("saveProduct updates in place", async () => {
  setup();
  await waitFor(() => expect(ctx.status).toBe("ready"));
  await act(() => ctx.saveProduct(4, { product_quantity: 9 }));
  expect(qtyOf(4)).toBe(9);
});

test("failed save leaves state and rethrows", async () => {
  setup();
  await waitFor(() => expect(ctx.status).toBe("ready"));
  vi.spyOn(api, "updateProduct").mockRejectedValueOnce(new ApiError("bad", 400, { product_name: ["x"] }));
  await act(async () => {
    await expect(ctx.saveProduct(4, { product_quantity: 9 })).rejects.toMatchObject({ status: 400 });
  });
  expect(qtyOf(4)).toBe(3);
});

test("removeCategory drops its products", async () => {
  setup();
  await waitFor(() => expect(ctx.status).toBe("ready"));
  await act(() => ctx.removeCategory(3));
  expect(ctx.products.some((p) => p.product_category === 3)).toBe(false);
  expect(ctx.categories).toHaveLength(5);
});

test("load failure sets status error and reload retries", async () => {
  vi.spyOn(api, "listProducts").mockRejectedValueOnce(new ApiError("down", 0));
  setup();
  await waitFor(() => expect(ctx.status).toBe("error"));
  expect(ctx.error.status).toBe(0);
  await act(() => ctx.reload());
  expect(ctx.status).toBe("ready");
  expect(ctx.products).toHaveLength(13);
});
