import { http, UPLOAD_TIMEOUT_MS } from "@/services/apiClient";
import { Testimonial } from "@/types/database";

export interface TestimonialPayload {
  name: string;
  event: string;
  rating: string;
  message: string;
  isPublished: boolean;
  sortOrder: string;
  photo?: File;
}

function toFormData(payload: TestimonialPayload): FormData {
  const fd = new FormData();
  fd.append("name", payload.name);
  if (payload.event) fd.append("event", payload.event);
  fd.append("rating", payload.rating || "5");
  fd.append("message", payload.message);
  fd.append("isPublished", String(payload.isPublished));
  fd.append("sortOrder", payload.sortOrder || "0");
  if (payload.photo) fd.append("photo", payload.photo);
  return fd;
}

export const testimonialsApi = {
  list: () => http.get<Testimonial[]>("/testimonials"),

  adminList: () => http.get<Testimonial[]>("/testimonials/admin"),

  create: (payload: TestimonialPayload) =>
    http.post<Testimonial>("/testimonials", toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT_MS,
    }),

  update: (id: string, payload: TestimonialPayload) =>
    http.put<Testimonial>(`/testimonials/${id}`, toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT_MS,
    }),

  remove: (id: string) => http.delete<void>(`/testimonials/${id}`),
};
