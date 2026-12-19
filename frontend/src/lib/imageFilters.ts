export type FoodPhotoFilterPreset =
  | "none"
  | "natural"
  | "professional"
  | "warm-golden"
  | "rustic-cafe"
  | "custom";

export interface PhotoAdjustments {
  warmth: number;
  tint: number;
  saturation: number;
  brilliance: number;
  contrast: number;
}

export const FOOD_PHOTO_FILTER_PRESETS: Array<{
  value: FoodPhotoFilterPreset;
  label: string;
  description: string;
  values: PhotoAdjustments;
}> = [
  {
    value: "none",
    label: "Tanpa filter",
    description: "Gunakan foto asli tanpa penyesuaian.",
    values: { warmth: 0, tint: 0, saturation: 0, brilliance: 0, contrast: 0 },
  },
  {
    value: "natural",
    label: "Natural / Clean",
    description: "Hangat ringan, tetap natural.",
    values: { warmth: 8, tint: 2, saturation: 3, brilliance: 8, contrast: 4 },
  },
  {
    value: "professional",
    label: "Professional Food Photography (Rekomendasi)",
    description: "Hangat seimbang, warna makanan lebih menggugah.",
    values: { warmth: 20, tint: 4, saturation: 5, brilliance: 15, contrast: 8 },
  },
  {
    value: "warm-golden",
    label: "Warm / Golden Food",
    description: "Nuansa emas hangat untuk makanan rumahan.",
    values: { warmth: 30, tint: 4, saturation: 6, brilliance: 12, contrast: 8 },
  },
  {
    value: "rustic-cafe",
    label: "Rustic / Cafe Aesthetic",
    description: "Hangat kuat dengan kesan rustic.",
    values: { warmth: 35, tint: 5, saturation: 8, brilliance: 10, contrast: 10 },
  },
  {
    value: "custom",
    label: "Kustom",
    description: "Atur nilai manual.",
    values: { warmth: 20, tint: 4, saturation: 5, brilliance: 15, contrast: 8 },
  },
];

export const DEFAULT_PRODUCT_PHOTO_PRESET: FoodPhotoFilterPreset = "professional";

export function getPresetValues(preset: FoodPhotoFilterPreset): PhotoAdjustments {
  return (
    FOOD_PHOTO_FILTER_PRESETS.find((item) => item.value === preset)?.values ?? {
      warmth: 0,
      tint: 0,
      saturation: 0,
      brilliance: 0,
      contrast: 0,
    }
  );
}

export function hasAdjustments(values: PhotoAdjustments): boolean {
  return (
    values.warmth !== 0 ||
    values.tint !== 0 ||
    values.saturation !== 0 ||
    values.brilliance !== 0 ||
    values.contrast !== 0
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Gagal memuat gambar untuk diproses."));
    image.src = src;
  });
}

function canvasToFile(canvas: HTMLCanvasElement, original: File): Promise<File> {
  const outputType = original.type === "image/png" ? "image/png" : "image/jpeg";
  const quality = outputType === "image/jpeg" ? 0.92 : undefined;
  const ext = outputType === "image/png" ? "png" : "jpg";
  const baseName = original.name.replace(/\.[^.]+$/, "") || "product-photo";
  const name = `${baseName}-filtered.${ext}`;

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Gagal memproses foto."));
          return;
        }
        resolve(new File([blob], name, { type: outputType, lastModified: Date.now() }));
      },
      outputType,
      quality,
    );
  });
}

/**
 * Apply food-photo adjustments to an image file.
 * - warmth/tint: pixel color shift
 * - saturation/contrast/brilliance: canvas filter
 */
export async function applyPhotoAdjustments(file: File, values: PhotoAdjustments): Promise<File> {
  if (!hasAdjustments(values)) return file;

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth || image.width;
    canvas.height = image.naturalHeight || image.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas tidak tersedia di browser ini.");

    // saturation, brilliance (as brightness), contrast via canvas filter
    const saturation = 100 + values.saturation;
    const brightness = 100 + values.brilliance * 0.6;
    const contrast = 100 + values.contrast;
    ctx.filter = `saturate(${saturation}%) brightness(${brightness}%) contrast(${contrast}%)`;
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    ctx.filter = "none";

    // warmth + tint via pixel manipulation
    if (values.warmth !== 0 || values.tint !== 0) {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const warmth = values.warmth;
      const tint = values.tint;

      // warmth: positive = warmer (more red/yellow, less blue)
      const rWarm = warmth * 0.9;
      const gWarm = warmth * 0.25;
      const bWarm = -warmth * 0.9;
      // tint: positive = greener, negative = magenta
      const rTint = -tint * 0.35;
      const gTint = tint * 0.7;
      const bTint = -tint * 0.35;

      for (let i = 0; i < data.length; i += 4) {
        data[i] = clamp(data[i] + rWarm + rTint, 0, 255);
        data[i + 1] = clamp(data[i + 1] + gWarm + gTint, 0, 255);
        data[i + 2] = clamp(data[i + 2] + bWarm + bTint, 0, 255);
      }
      ctx.putImageData(imageData, 0, 0);
    }

    return await canvasToFile(canvas, file);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function createAdjustedPreviewUrl(
  file: File,
  values: PhotoAdjustments,
): Promise<string> {
  const adjusted = await applyPhotoAdjustments(file, values);
  return URL.createObjectURL(adjusted);
}
