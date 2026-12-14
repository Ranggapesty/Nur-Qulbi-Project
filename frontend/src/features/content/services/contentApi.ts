import { http, UPLOAD_TIMEOUT_MS } from "@/services/apiClient";
import { Content, GalleryItem } from "@/types/database";

export const contentApi = {
  get: () => http.get<Content>("/content"),

  update: (payload: Partial<Content>) => http.put<Content>("/content", payload),

  uploadOwnerPhoto: (image: File) => {
    const fd = new FormData();
    fd.append("image", image);
    return http.post<Content>("/content/owner-photo", fd, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT_MS,
    });
  },
};

export interface GalleryPayload {
  caption?: string;
  sortOrder?: string;
  image?: File;
}

function galleryFormData(payload: GalleryPayload): FormData {
  const fd = new FormData();
  if (payload.image) fd.append("image", payload.image);
  if (payload.caption !== undefined) fd.append("caption", payload.caption);
  if (payload.sortOrder !== undefined) fd.append("sortOrder", payload.sortOrder || "0");
  return fd;
}

export const galleryApi = {
  list: () => http.get<GalleryItem[]>("/gallery"),

  create: (payload: GalleryPayload & { image: File }) =>
    http.post<GalleryItem>("/gallery", galleryFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT_MS,
    }),

  update: (id: string, payload: GalleryPayload) =>
    http.put<GalleryItem>(`/gallery/${id}`, galleryFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT_MS,
    }),

  remove: (id: string) => http.delete<void>(`/gallery/${id}`),
};
