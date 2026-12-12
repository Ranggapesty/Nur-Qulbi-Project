import { cache } from "react";
import { ApiRequestError } from "@/services/apiClient";
import { contentApi } from "./services/contentApi";
import { Content } from "@/types/database";

export interface PublicContentResult {
  content: Content | null;
  error: string | null;
}

export const getPublicContent = cache(async (): Promise<PublicContentResult> => {
  try {
    return { content: await contentApi.get(), error: null };
  } catch (error) {
    const message =
      error instanceof ApiRequestError
        ? error.message
        : "Tidak dapat menghubungi layanan backend.";
    return { content: null, error: `Informasi usaha gagal dimuat: ${message}` };
  }
});
