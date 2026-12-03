import { createProduct, deleteProduct, listProducts, updateProduct, uploadPhoto } from "./api";

beforeEach(() => {
  global.fetch = vi.fn();
});

test("PATCH sends JSON, CSRF header and cookies", async () => {
  document.cookie = "csrftoken=abc123";
  fetch.mockResolvedValue(new Response(JSON.stringify({ product_id: 4 }), { status: 200 }));
  await updateProduct(4, { product_quantity: 5 });
  const [url, opts] = fetch.mock.calls[0];
  expect(url).toBe("/api/products/4/");
  expect(opts.method).toBe("PATCH");
  expect(opts.credentials).toBe("include");
  expect(opts.headers["X-CSRFToken"]).toBe("abc123");
  expect(opts.headers["Content-Type"]).toBe("application/json");
  expect(JSON.parse(opts.body)).toEqual({ product_quantity: 5 });
});

test("uploadPhoto sends FormData without a Content-Type", async () => {
  fetch.mockResolvedValue(new Response("{}", { status: 200 }));
  await uploadPhoto(4, new File(["x"], "a.jpg"));
  const opts = fetch.mock.calls[0][1];
  expect(opts.body).toBeInstanceOf(FormData);
  expect(opts.body.get("product_image")).toBeInstanceOf(File);
  expect(opts.headers["Content-Type"]).toBeUndefined();
});

test("400 becomes ApiError with field errors", async () => {
  fetch.mockResolvedValue(
    new Response(JSON.stringify({ product_name: ["This field is required."] }), { status: 400 })
  );
  await expect(createProduct({})).rejects.toMatchObject({
    status: 400,
    fieldErrors: { product_name: ["This field is required."] },
  });
});

test("network failure becomes status 0", async () => {
  fetch.mockRejectedValue(new TypeError("Failed to fetch"));
  await expect(listProducts()).rejects.toMatchObject({ status: 0 });
});

test("DELETE 204 resolves null", async () => {
  fetch.mockResolvedValue(new Response(null, { status: 204 }));
  await expect(deleteProduct(4)).resolves.toBeNull();
});
