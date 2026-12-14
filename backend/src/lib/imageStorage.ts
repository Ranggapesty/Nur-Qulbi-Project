import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import {
  ALLOWED_IMAGE_FORMATS,
  IMAGE_VARIANT_WIDTHS,
  MAX_IMAGE_PIXELS,
  type ImageVariantWidth,
} from "../config/constants";
import { env } from "../config/env";
import { MESSAGES } from "../shared/constants";
import { ApiError } from "../shared/utils/ApiError";
import { logger } from "./logger";

export const uploadRoot = path.resolve(env.UPLOAD_DIR);

if (!fs.existsSync(uploadRoot)) {
  fs.mkdirSync(uploadRoot, { recursive: true });
}

export interface SavedImage {
  filename: string;
  path: string;
  size: number;
  files: string[];
}

const VARIANT_QUALITY: Record<ImageVariantWidth, number> = {
  320: 78,
  640: 80,
  1200: 82,
  1920: 85,
};

function sanitizeBaseName(originalName: string): string {
  const base = path.parse(originalName).name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return base || "image";
}

function variantFilename(masterFilename: string, width: ImageVariantWidth): string {
  return masterFilename.replace(/\.webp$/i, `-${width}.webp`);
}

async function delay(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function deleteUploadFiles(filenames: string[]): Promise<void> {
  await Promise.all(
    [...new Set(filenames)].map(async (filename) => {
      const safeName = path.basename(filename);
      if (safeName !== filename) return;

      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          await fs.promises.unlink(path.join(uploadRoot, safeName));
          return;
        } catch (error) {
          const code = (error as NodeJS.ErrnoException).code;
          if (code === "ENOENT") return;

          if ((code === "EBUSY" || code === "EPERM") && attempt < 2) {
            await delay(50 * (attempt + 1));
            continue;
          }

          logger.warn("Failed to remove uploaded image", { filename: safeName, code });
          return;
        }
      }
    })
  );
}

export async function deleteUploadByUrl(imageUrl?: string | null): Promise<void> {
  if (!imageUrl?.startsWith("/uploads/")) return;

  let filename: string;
  try {
    filename = decodeURIComponent(imageUrl.slice("/uploads/".length));
  } catch {
    return;
  }

  if (!filename || path.basename(filename) !== filename) return;

  const ext = path.extname(filename);
  const stem = ext ? filename.slice(0, -ext.length) : filename;
  const filenames = [
    filename,
    ...IMAGE_VARIANT_WIDTHS.map((width) => `${stem}-${width}${ext}`),
  ];

  await deleteUploadFiles(filenames);
}

export async function saveOptimizedImage(
  buffer: Buffer,
  originalName: string
): Promise<SavedImage> {
  const base = sanitizeBaseName(originalName);
  const unique = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  const masterFilename = `${base}-${unique}.webp`;
  const masterPath = path.join(uploadRoot, masterFilename);
  const files: string[] = [];

  try {
    const pipeline = sharp(buffer, {
      failOn: "error",
      limitInputPixels: MAX_IMAGE_PIXELS,
      sequentialRead: true,
    })
      .rotate()
      .toColourspace("srgb");

    const metadata = await pipeline.metadata();
    if (
      !metadata.format ||
      !ALLOWED_IMAGE_FORMATS.includes(metadata.format as (typeof ALLOWED_IMAGE_FORMATS)[number])
    ) {
      throw ApiError.badRequest(MESSAGES.UPLOAD_INVALID_TYPE);
    }

    if (
      metadata.width &&
      metadata.height &&
      metadata.width * metadata.height > MAX_IMAGE_PIXELS
    ) {
      throw ApiError.badRequest(MESSAGES.UPLOAD_TOO_MANY_PIXELS);
    }

    await fs.promises.mkdir(uploadRoot, { recursive: true });

    await Promise.all(
      IMAGE_VARIANT_WIDTHS.map(async (width) => {
        const filename =
          width === 1920 ? masterFilename : variantFilename(masterFilename, width);
        files.push(filename);

        await pipeline
          .clone()
          .resize({
            width,
            height: width,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({
            quality: VARIANT_QUALITY[width],
            effort: 4,
            smartSubsample: true,
          })
          .toFile(path.join(uploadRoot, filename));
      })
    );

    const stats = await fs.promises.stat(masterPath);
    return {
      filename: masterFilename,
      path: masterPath,
      size: stats.size,
      files,
    };
  } catch (error) {
    await deleteUploadFiles(files);

    if (error instanceof ApiError) throw error;
    logger.warn("Image processing failed", {
      originalName,
      message: error instanceof Error ? error.message : String(error),
    });
    throw ApiError.badRequest(MESSAGES.UPLOAD_INVALID_IMAGE);
  }
}
