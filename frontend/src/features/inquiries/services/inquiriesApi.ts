import { http } from "@/services/apiClient";
import { Inquiry, InquiryStatus } from "@/types/database";

export interface InquiryPayload {
  name: string;
  phone: string;
  productName?: string;
  quantity?: string;
  eventDate?: string;
  message?: string;
  source?: string;
  website?: string;
}

export const inquiriesApi = {
  create: (payload: InquiryPayload) => http.post<Inquiry>("/inquiries", payload),

  list: (status?: InquiryStatus | "") =>
    http.get<Inquiry[]>("/inquiries", { params: status ? { status } : undefined }),

  updateStatus: (id: string, status: InquiryStatus) =>
    http.patch<Inquiry>(`/inquiries/${id}`, { status }),

  remove: (id: string) => http.delete<void>(`/inquiries/${id}`),
};
