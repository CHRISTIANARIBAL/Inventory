// Pages import from here. VITE_USE_MOCK=true → sample data; otherwise Django.
import * as real from "./api";
import * as mock from "./api.mock";

const impl = import.meta.env.VITE_USE_MOCK === "true" ? mock : real;

export const usingMock = impl === mock;
export { ApiError } from "./api";

export const listProducts = (...a) => impl.listProducts(...a);
export const getProduct = (...a) => impl.getProduct(...a);
export const createProduct = (...a) => impl.createProduct(...a);
export const updateProduct = (...a) => impl.updateProduct(...a);
export const uploadPhoto = (...a) => impl.uploadPhoto(...a);
export const deleteProduct = (...a) => impl.deleteProduct(...a);
export const listCategories = (...a) => impl.listCategories(...a);
export const createCategory = (...a) => impl.createCategory(...a);
export const renameCategory = (...a) => impl.renameCategory(...a);
export const deleteCategory = (...a) => impl.deleteCategory(...a);
