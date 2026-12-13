import { cache } from "react";
import { ApiRequestError } from "@/services/apiClient";
import { timelineApi } from "@/features/timeline/services/timelineApi";
import { certificatesApi } from "@/features/certificates/services/certificatesApi";
import { testimonialsApi } from "@/features/testimonials/services/testimonialsApi";
import { faqsApi } from "@/features/faqs/services/faqsApi";
import { galleryApi } from "@/features/content/services/contentApi";
import {
  Certificate,
  FaqItem,
  GalleryItem,
  Testimonial,
  TimelineEvent,
} from "@/types/database";

export interface PublicListResult<T> {
  items: T[];
  error: string | null;
}

async function fetchList<T>(
  loader: () => Promise<T[]>,
  label: string
): Promise<PublicListResult<T>> {
  try {
    return { items: await loader(), error: null };
  } catch (error) {
    const message =
      error instanceof ApiRequestError
        ? error.message
        : "Tidak dapat menghubungi layanan backend.";
    return { items: [], error: `${label} gagal dimuat: ${message}` };
  }
}

export const getPublicTimeline = cache((): Promise<PublicListResult<TimelineEvent>> =>
  fetchList(() => timelineApi.list(), "Riwayat")
);

export const getPublicCertificates = cache((): Promise<PublicListResult<Certificate>> =>
  fetchList(() => certificatesApi.list(), "Sertifikat")
);

export const getPublicTestimonials = cache((): Promise<PublicListResult<Testimonial>> =>
  fetchList(() => testimonialsApi.list(), "Testimoni")
);

export const getPublicFaqs = cache((): Promise<PublicListResult<FaqItem>> =>
  fetchList(() => faqsApi.list(), "FAQ")
);

export const getPublicGallery = cache((): Promise<PublicListResult<GalleryItem>> =>
  fetchList(() => galleryApi.list(), "Galeri")
);
