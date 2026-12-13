import { http } from "@/services/apiClient";
import { FaqItem } from "@/types/database";

export interface FaqPayload {
  question: string;
  answer: string;
  sortOrder: string;
}

export const faqsApi = {
  list: () => http.get<FaqItem[]>("/faqs"),

  create: (payload: FaqPayload) => http.post<FaqItem>("/faqs", payload),

  update: (id: string, payload: FaqPayload) => http.put<FaqItem>(`/faqs/${id}`, payload),

  remove: (id: string) => http.delete<void>(`/faqs/${id}`),
};
