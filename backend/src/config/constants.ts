export const APP_NAME = "Nur'Qulbi Catering API";
export const API_PREFIX = "/api";

export const PRODUCT_CATEGORIES = [
  "catering",
  "snack",
  "dry-cake",
  "boxed-meal",
  "event-package",
  "buffet",
  "other",
] as const;

export const INQUIRY_STATUSES = ["new", "contacted", "closed"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const MAX_UPLOAD_SIZE_MB = 5;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"] as const;
