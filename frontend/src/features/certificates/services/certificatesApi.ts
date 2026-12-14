import { http, UPLOAD_TIMEOUT_MS } from "@/services/apiClient";
import { Certificate } from "@/types/database";

export interface CertificatePayload {
  title: string;
  issuer: string;
  issuedYear: string;
  sortOrder: string;
  image?: File;
}

function toFormData(payload: CertificatePayload): FormData {
  const fd = new FormData();
  fd.append("title", payload.title);
  if (payload.issuer) fd.append("issuer", payload.issuer);
  if (payload.issuedYear) fd.append("issuedYear", payload.issuedYear);
  fd.append("sortOrder", payload.sortOrder || "0");
  if (payload.image) fd.append("image", payload.image);
  return fd;
}

export const certificatesApi = {
  list: () => http.get<Certificate[]>("/certificates"),

  create: (payload: CertificatePayload) =>
    http.post<Certificate>("/certificates", toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT_MS,
    }),

  update: (id: string, payload: CertificatePayload) =>
    http.put<Certificate>(`/certificates/${id}`, toFormData(payload), {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: UPLOAD_TIMEOUT_MS,
    }),

  remove: (id: string) => http.delete<void>(`/certificates/${id}`),
};
