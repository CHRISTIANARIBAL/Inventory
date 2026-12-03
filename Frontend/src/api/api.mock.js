// In-memory stand-in for the Django API. Same function names and return
// shapes as api.js, so pages can't tell which one they're using.
import { ApiError } from "./api";
import { sampleCategories, sampleProducts } from "./sampleData";

let categories = [];
let products = [];
let nextProductId = 1;
let nextCategoryId = 1;

export function resetMock() {
  categories = structuredClone(sampleCategories);
  products = structuredClone(sampleProducts);
  nextProductId = Math.max(...products.map((p) => p.product_id)) + 1;
  nextCategoryId = Math.max(...categories.map((c) => c.category_id)) + 1;
}
resetMock();

const DELAY = import.meta.env.MODE === "test" ? 0 : 150;
const wait = (value) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), DELAY));

const required = (field) => new ApiError("Invalid data", 400, { [field]: ["This field is required."] });
const notFound = () => new ApiError("Not found.", 404);

function withCategoryName(p) {
  const c = categories.find((x) => x.category_id === p.product_category);
  return { ...p, category_name: c ? c.category_name : "" };
}

function findProduct(id) {
  const p = products.find((x) => x.product_id === Number(id));
  if (!p) throw notFound();
  return p;
}

function validateProduct(p) {
  if (!String(p.product_name ?? "").trim()) throw required("product_name");
  if (!categories.some((c) => c.category_id === Number(p.product_category))) throw required("product_category");
}

export async function listProducts() {
  return wait(products.map(withCategoryName));
}

export async function getProduct(id) {
  return wait(withCategoryName(findProduct(id)));
}

export async function createProduct(data, file) {
  const p = {
    product_name: "",
    product_image: null,
    product_description: "",
    product_quantity: 0,
    product_selling_price: 0,
    product_purchase_price: 0,
    product_wholesale_price: 0,
    product_supplier: "",
    ...data,
    product_id: nextProductId,
  };
  p.product_category = Number(p.product_category);
  validateProduct(p);
  if (file) p.product_image = URL.createObjectURL(file);
  nextProductId += 1;
  products.push(p);
  return wait(withCategoryName(p));
}

export async function updateProduct(id, changes) {
  const p = findProduct(id);
  const next = { ...p, ...changes, product_id: p.product_id };
  if ("product_category" in changes) next.product_category = Number(changes.product_category);
  validateProduct(next);
  Object.assign(p, next);
  return wait(withCategoryName(p));
}

export async function uploadPhoto(id, file) {
  const p = findProduct(id);
  p.product_image = URL.createObjectURL(file);
  return wait(withCategoryName(p));
}

export async function deleteProduct(id) {
  findProduct(id);
  products = products.filter((x) => x.product_id !== Number(id));
  return wait(null);
}

export async function listCategories() {
  return wait(categories);
}

export async function createCategory(name) {
  if (!String(name ?? "").trim()) throw required("category_name");
  const c = { category_id: nextCategoryId++, category_name: name.trim() };
  categories.push(c);
  return wait(c);
}

export async function renameCategory(id, name) {
  if (!String(name ?? "").trim()) throw required("category_name");
  const c = categories.find((x) => x.category_id === Number(id));
  if (!c) throw notFound();
  c.category_name = name.trim();
  return wait(c);
}

export async function deleteCategory(id) {
  const cid = Number(id);
  if (!categories.some((x) => x.category_id === cid)) throw notFound();
  categories = categories.filter((x) => x.category_id !== cid);
  products = products.filter((x) => x.product_category !== cid); // backend cascades
  return wait(null);
}
