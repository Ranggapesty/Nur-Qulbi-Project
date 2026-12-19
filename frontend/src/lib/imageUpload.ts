export const MAX_IMAGE_UPLOAD_MB = 5;
export const MAX_IMAGE_UPLOAD_BYTES = MAX_IMAGE_UPLOAD_MB * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const IMAGE_ACCEPT_ATTRIBUTE = ACCEPTED_IMAGE_TYPES.join(",");

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(0.1, bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const MAX_IMAGE_DIMENSION = 1920;

export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return "Format gambar harus JPG, PNG, atau WebP.";
  }

  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return `Ukuran gambar maksimal ${MAX_IMAGE_UPLOAD_MB} MB.`;
  }

  return null;
}

export function validateImageFileType(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return "Format gambar harus JPG, PNG, atau WebP.";
  }
  return null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Gagal memuat gambar untuk diproses."));
    image.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Gagal mengompres gambar."));
          return;
        }
        resolve(blob);
      },
      type,
      quality,
    );
  });
}

/**
 * Compress/normalize an image file for upload.
 * - Rejects unsupported types.
 * - Resizes large images to MAX_IMAGE_DIMENSION.
 * - Re-encodes as JPEG when needed to reduce size.
 * - Tries progressively lower quality until under MAX_IMAGE_UPLOAD_BYTES.
 */
export async function compressImageFile(
  file: File,
  options?: { maxBytes?: number; maxDimension?: number },
): Promise<{ file: File; compressed: boolean }> {
  const typeError = validateImageFileType(file);
  if (typeError) throw new Error(typeError);

  const maxBytes = options?.maxBytes ?? MAX_IMAGE_UPLOAD_BYTES;
  const maxDimension = options?.maxDimension ?? MAX_IMAGE_DIMENSION;

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const srcW = image.naturalWidth || image.width;
    const srcH = image.naturalHeight || image.height;
    const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const needsResize = targetW !== srcW || targetH !== srcH;
    const needsSizeReduction = file.size > maxBytes;
    // Re-encode oversized files; also normalize large photos for faster preview/upload.
    const shouldProcess = needsResize || needsSizeReduction || file.size > 1.5 * 1024 * 1024;

    if (!shouldProcess) {
      return { file, compressed: false };
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas tidak tersedia di browser ini.");
    ctx.drawImage(image, 0, 0, targetW, targetH);

    // Prefer JPEG for photos to get good compression; keep PNG only if original was PNG and small enough.
    const outputType = file.type === "image/png" && !needsSizeReduction && !needsResize ? "image/png" : "image/jpeg";
    const qualities = outputType === "image/jpeg" ? [0.9, 0.84, 0.78, 0.72, 0.66, 0.6] : [0.92];

    let blob: Blob | null = null;
    for (const quality of qualities) {
      blob = await canvasToBlob(canvas, outputType, quality);
      if (blob.size <= maxBytes) break;
    }

    if (!blob) throw new Error("Gagal mengompres gambar.");
    if (blob.size > maxBytes) {
      throw new Error(`Gambar masih terlalu besar setelah dikompres. Maksimal ${MAX_IMAGE_UPLOAD_MB} MB.`);
    }

    const ext = outputType === "image/png" ? "png" : "jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    const outName = `${baseName}.${ext}`;
    const compressedFile = new File([blob], outName, { type: outputType, lastModified: Date.now() });
    return { file: compressedFile, compressed: true };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
