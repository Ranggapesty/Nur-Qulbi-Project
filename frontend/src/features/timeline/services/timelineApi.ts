import { http } from "@/services/apiClient";
import { TimelineEvent } from "@/types/database";

export interface TimelinePayload {
  year: string;
  title: string;
  description: string;
  sortOrder: string;
}

export const timelineApi = {
  list: () => http.get<TimelineEvent[]>("/timeline"),

  create: (payload: TimelinePayload) => http.post<TimelineEvent>("/timeline", payload),

  update: (id: string, payload: TimelinePayload) =>
    http.put<TimelineEvent>(`/timeline/${id}`, payload),

  remove: (id: string) => http.delete<void>(`/timeline/${id}`),
};
