export const MAX_IMAGE_UPLOAD_MB = 5;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const IMAGE_ACCEPT_ATTRIBUTE = ACCEPTED_IMAGE_TYPES.join(",");

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return "Format gambar harus JPG, PNG, atau WebP.";
  }

  if (file.size > MAX_IMAGE_UPLOAD_MB * 1024 * 1024) {
    return `Ukuran gambar maksimal ${MAX_IMAGE_UPLOAD_MB} MB.`;
  }

  return null;
}
