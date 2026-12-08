import { http } from "@/services/apiClient";
import { Content, GalleryItem } from "@/types/database";

export const contentApi = {
  get: () => http.get<Content>("/content"),

  update: (payload: Partial<Content>) => http.put<Content>("/content", payload),
};

export const galleryApi = {
  list: () => http.get<GalleryItem[]>("/gallery"),

  create: (payload: { caption?: string; sortOrder?: number; image: File }) => {
    const fd = new FormData();
    fd.append("image", payload.image);
    if (payload.caption) fd.append("caption", payload.caption);
    if (payload.sortOrder !== undefined) fd.append("sortOrder", String(payload.sortOrder));
    return http.post<GalleryItem>("/gallery", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  remove: (id: string) => http.delete<void>(`/gallery/${id}`),
};
