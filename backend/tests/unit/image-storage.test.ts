import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import sharp from "sharp";
import { MESSAGES } from "../../src/shared/constants";

const loggerMock = vi.hoisted(() => ({
  warn: vi.fn(),
}));

vi.mock("../../src/lib/logger", () => ({
  logger: loggerMock,
}));

import {
  deleteUploadByUrl,
  deleteUploadFiles,
  saveOptimizedImage,
  uploadRoot,
} from "../../src/lib/imageStorage";

async function createImage(format: "png" | "gif") {
  const pipeline = sharp({
    create: {
      width: 4,
      height: 3,
      channels: 3,
      background: { r: 200, g: 100, b: 50 },
    },
  });
  return format === "png" ? pipeline.png().toBuffer() : pipeline.gif().toBuffer();
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  const leftovers = fs.existsSync(uploadRoot)
    ? fs.readdirSync(uploadRoot).map((file) => path.join(uploadRoot, file))
    : [];
  for (const file of leftovers) fs.rmSync(file, { force: true });
});

afterAll(() => {
  fs.rmSync(uploadRoot, { recursive: true, force: true });
});

describe("image storage", () => {
  it("optimizes an image into all configured variants and deletes them by URL", async () => {
    const png = await createImage("png");
    const saved = await saveOptimizedImage(png, "Foto Nasi Goreng (1).PNG");

    expect(saved.filename).toMatch(/^foto-nasi-goreng-1-\d+-[a-f0-9]{8}\.webp$/);
    expect(saved.files).toHaveLength(4);
    expect(saved.files).toEqual(
      expect.arrayContaining([
        saved.filename,
        saved.filename.replace(/\.webp$/, "-320.webp"),
        saved.filename.replace(/\.webp$/, "-640.webp"),
        saved.filename.replace(/\.webp$/, "-1200.webp"),
      ]),
    );
    for (const file of saved.files) {
      const stat = fs.statSync(path.join(uploadRoot, file));
      expect(stat.size).toBeGreaterThan(0);
    }
    expect(saved.path).toBe(path.join(uploadRoot, saved.filename));
    expect(saved.size).toBeGreaterThan(0);

    await deleteUploadByUrl(`/uploads/${saved.filename}`);
    for (const file of saved.files) {
      expect(fs.existsSync(path.join(uploadRoot, file))).toBe(false);
    }
  });

  it("uses a fallback base name for symbol-only filenames", async () => {
    const saved = await saveOptimizedImage(await createImage("png"), "!!!.png");
    expect(saved.filename).toMatch(/^image-\d+-[a-f0-9]{8}\.webp$/);
  });

  it("rejects unsupported formats, corrupt files, and oversized pixel dimensions", async () => {
    const gif = await createImage("gif");
    await expect(saveOptimizedImage(gif, "anim.gif")).rejects.toMatchObject({
      statusCode: 400,
      message: MESSAGES.UPLOAD_INVALID_TYPE,
    });

    await expect(
      saveOptimizedImage(Buffer.from("not-an-image"), "broken.png"),
    ).rejects.toMatchObject({
      statusCode: 400,
      message: MESSAGES.UPLOAD_INVALID_IMAGE,
    });

    const huge = await sharp({
      create: {
        width: 5000,
        height: 5000,
        channels: 3,
        background: { r: 0, g: 0, b: 0 },
      },
    })
      .png()
      .toBuffer();
    await expect(saveOptimizedImage(huge, "huge.png")).rejects.toMatchObject({
      statusCode: 400,
    });
  }, 30_000);

  it("ignores URLs that are not managed uploads and blocks path traversal", async () => {
    await expect(deleteUploadByUrl(null)).resolves.toBeUndefined();
    await expect(deleteUploadByUrl("")).resolves.toBeUndefined();
    await expect(deleteUploadByUrl("https://example.com/uploads/a.webp")).resolves.toBeUndefined();
    await expect(deleteUploadByUrl("/uploads/")).resolves.toBeUndefined();
    await expect(deleteUploadByUrl("/uploads/%E0%A4%A")).resolves.toBeUndefined();

    const outside = path.join(os.tmpdir(), `nurqulbi-outside-${randomUUID()}.webp`);
    fs.writeFileSync(outside, "keep");
    try {
      await deleteUploadByUrl(`/uploads/../${path.basename(outside)}`);
      expect(fs.existsSync(outside)).toBe(true);
    } finally {
      fs.rmSync(outside, { force: true });
    }
  });

  it("deduplicates filenames and tolerates missing or unsafe files", async () => {
    const saved = await saveOptimizedImage(await createImage("png"), "foto.png");
    await deleteUploadFiles([
      saved.filename,
      saved.filename,
      ...saved.files,
      "../outside.webp",
      "missing.webp",
    ]);

    for (const file of saved.files) {
      expect(fs.existsSync(path.join(uploadRoot, file))).toBe(false);
    }
    await expect(deleteUploadFiles(["another-missing.webp"])).resolves.toBeUndefined();
  });

  it("retries transient unlink failures and logs permanent ones", async () => {
    const saved = await saveOptimizedImage(await createImage("png"), "retry.png");
    const unlinkSpy = vi
      .spyOn(fs.promises, "unlink")
      .mockRejectedValueOnce(Object.assign(new Error("busy"), { code: "EBUSY" }))
      .mockRejectedValueOnce(Object.assign(new Error("permission"), { code: "EPERM" }))
      .mockRejectedValueOnce(Object.assign(new Error("denied"), { code: "EACCES" }));

    try {
      await deleteUploadFiles([saved.filename]);
      expect(unlinkSpy).toHaveBeenCalledTimes(3);
      expect(loggerMock.warn).toHaveBeenCalledWith("Failed to remove uploaded image", {
        filename: saved.filename,
        code: "EACCES",
      });
    } finally {
      unlinkSpy.mockRestore();
    }
  });

  it("cleans up written files when processing fails after writing variants", async () => {
    const png = await createImage("png");
    const spy = vi
      .spyOn(fs.promises, "stat")
      .mockRejectedValueOnce(new Error("disk full"));

    try {
      await expect(saveOptimizedImage(png, "partial.png")).rejects.toMatchObject({
        statusCode: 400,
        message: MESSAGES.UPLOAD_INVALID_IMAGE,
      });
      expect(loggerMock.warn).toHaveBeenCalledWith("Image processing failed", {
        originalName: "partial.png",
        message: "disk full",
      });
      expect(fs.readdirSync(uploadRoot)).toEqual([]);
    } finally {
      spy.mockRestore();
    }
  });
});
