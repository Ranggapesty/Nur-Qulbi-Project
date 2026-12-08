import { http } from "@/services/apiClient";
import { Product } from "@/types/database";

export interface ProductPayload {
  name: string;
  category: string;
  price: string;
  description: string;
  minOrder: string;
  calories: string;
  sortOrder: string;
  isPublished: boolean;
  image?: File;
}

function toFormData(payload: ProductPayload): FormData {
  const fd = new FormData();
  fd.append("name", payload.name);
  fd.append("category", payload.category);
  if (payload.price) fd.append("price", payload.price);
  if (payload.description) fd.append("description", payload.description);
  if (payload.minOrder) fd.append("minOrder", payload.minOrder);
  if (payload.calories) fd.append("calories", payload.calories);
  fd.append("sortOrder", payload.sortOrder || "0");
  fd.append("isPublished", String(payload.isPublished));
  if (payload.image) fd.append("image", payload.image);
  return fd;
}

export const productsApi = {
  list: (params?: { category?: string; search?: string }) =>
    http.get<Product[]>("/products", { params }),

  getBySlug: (slug: string) => http.get<Product>(`/products/${slug}`),

  create: (payload: ProductPayload) =>
    http.post<Product>("/products", toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  update: (id: string, payload: ProductPayload) =>
    http.put<Product>(`/products/${id}`, toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  remove: (id: string) => http.delete<void>(`/products/${id}`),
};
