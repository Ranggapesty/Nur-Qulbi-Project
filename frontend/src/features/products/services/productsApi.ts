import { http, UPLOAD_TIMEOUT_MS } from "@/services/apiClient";
import { Product } from "@/types/database";

export interface ProductPayload {
  name: string;
  category: string;
  description: string;
  minOrder: string;
  isPublished: boolean;
  image?: File;
}

function toFormData(payload: ProductPayload): FormData {
  const fd = new FormData();
  fd.append("name", payload.name);
  fd.append("category", payload.category);
  if (payload.description) fd.append("description", payload.description);
  if (payload.minOrder) fd.append("minOrder", payload.minOrder);
  fd.append("isPublished", String(payload.isPublished));
  if (payload.image) fd.append("image", payload.image);
  return fd;
}

export const productsApi = {
  list: (params?: { category?: string; search?: string }) =>
    http.get<Product[]>("/products", { params }),

  adminList: () => http.get<Product[]>("/products/admin/list"),

  catalogVersion: () => http.get<{ updatedAt: number }>("/products/catalog-version"),

  getBySlug: (slug: string) => http.get<Product>(`/products/${slug}`),

  create: (payload: ProductPayload) =>
    http.post<Product>("/products", toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT_MS,
    }),

  update: (id: string, payload: ProductPayload) =>
    http.put<Product>(`/products/${id}`, toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT_MS,
    }),

  remove: (id: string) => http.delete<void>(`/products/${id}`),
};
