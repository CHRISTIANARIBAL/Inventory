import {
  createProduct,
  deleteCategory,
  getProduct,
  listCategories,
  listProducts,
  renameCategory,
  resetMock,
  updateProduct,
} from "./api.mock";

beforeEach(resetMock);

test("lists sample data", async () => {
  expect(await listProducts()).toHaveLength(13);
  expect(await listCategories()).toHaveLength(6);
});

test("update persists and returns the product", async () => {
  const p = await updateProduct(4, { product_quantity: 9 });
  expect(p.product_quantity).toBe(9);
  expect((await getProduct(4)).product_quantity).toBe(9);
});

test("create requires a name", async () => {
  await expect(createProduct({ product_name: "" })).rejects.toMatchObject({
    status: 400,
    fieldErrors: { product_name: ["This field is required."] },
  });
});

test("deleting a category cascades to its products", async () => {
  await deleteCategory(3);
  expect((await listProducts()).some((p) => p.product_category === 3)).toBe(false);
});

test("renaming a category updates category_name on products", async () => {
  await renameCategory(4, "Cameras");
  expect((await getProduct(4)).category_name).toBe("Cameras");
});

test("returned objects are copies, not the store itself", async () => {
  const [first] = await listProducts();
  first.product_quantity = 999;
  expect((await getProduct(first.product_id)).product_quantity).not.toBe(999);
});
