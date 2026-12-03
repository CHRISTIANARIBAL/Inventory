// The only module in the app that calls fetch(). Talks to the Django REST API.

const BASE = "/api";

export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function getCookie(name) {
  const row = document.cookie.split("; ").find((r) => r.startsWith(name + "="));
  return row ? decodeURIComponent(row.slice(name.length + 1)) : undefined;
}

async function request(path, { method = "GET", body } = {}) {
  const isForm = body instanceof FormData;
  const headers = {};
  const csrf = getCookie("csrftoken");
  if (csrf) headers["X-CSRFToken"] = csrf;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      credentials: "include",
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the inventory server.", 0);
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = data && typeof data.detail === "string" ? data.detail : `Request failed (${res.status})`;
    const fieldErrors = data && typeof data === "object" && !Array.isArray(data) ? { ...data } : {};
    delete fieldErrors.detail;
    throw new ApiError(detail, res.status, fieldErrors);
  }
  return data;
}

function toForm(data, file) {
  const form = new FormData();
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined && v !== null) form.append(k, v);
  }
  if (file) form.append("product_image", file);
  return form;
}

export const listProducts = () => request("/products/");
export const getProduct = (id) => request(`/products/${id}/`);
export const createProduct = (data, file) =>
  request("/products/", { method: "POST", body: file ? toForm(data, file) : data });
export const updateProduct = (id, changes) => request(`/products/${id}/`, { method: "PATCH", body: changes });
export const uploadPhoto = (id, file) => request(`/products/${id}/`, { method: "PATCH", body: toForm({}, file) });
export const deleteProduct = (id) => request(`/products/${id}/`, { method: "DELETE" });

export const listCategories = () => request("/categories/");
export const createCategory = (name) => request("/categories/", { method: "POST", body: { category_name: name } });
export const renameCategory = (id, name) =>
  request(`/categories/${id}/`, { method: "PATCH", body: { category_name: name } });
export const deleteCategory = (id) => request(`/categories/${id}/`, { method: "DELETE" });
