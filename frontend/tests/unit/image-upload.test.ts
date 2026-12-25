import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ACCEPTED_IMAGE_TYPES,
  IMAGE_ACCEPT_ATTRIBUTE,
  MAX_IMAGE_UPLOAD_BYTES,
  MAX_IMAGE_UPLOAD_MB,
  compressImageFile,
  formatFileSize,
  validateImageFile,
  validateImageFileType,
} from "@/lib/imageUpload";

interface FakeImageOptions {
  width: number;
  height: number;
  fail?: boolean;
}

function installFakeImage({ width, height, fail = false }: FakeImageOptions) {
  class FakeImage {
    naturalWidth = width;
    naturalHeight = height;
    width = width;
    height = height;
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;

    set src(_value: string) {
      queueMicrotask(() => {
        if (fail) this.onerror?.();
        else this.onload?.();
      });
    }
  }

  vi.stubGlobal("Image", FakeImage as unknown as typeof Image);
}

function makeFile(name: string, type: string, size: number): File {
  const file = new File(["x"], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}

function mockCanvas(options: {
  context?: Record<string, unknown> | null;
  blobSizes?: Array<number | null>;
  calls?: Array<{ type?: string; quality?: unknown }>;
}) {
  const { context = { drawImage: vi.fn() }, blobSizes = [100], calls = [] } = options;

  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );

  let index = 0;
  const toBlob = vi
    .spyOn(HTMLCanvasElement.prototype, "toBlob")
    .mockImplementation((callback, type, quality) => {
      calls.push({ type, quality });
      const size = blobSizes[Math.min(index, blobSizes.length - 1)];
      index += 1;
      if (size === null) {
        callback(null);
        return;
      }
      const blob = new Blob(["x"], { type: type ?? "image/jpeg" });
      Object.defineProperty(blob, "size", { value: size });
      callback(blob);
    });

  return { toBlob, calls };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("image upload constants and validation", () => {
  it("exposes supported formats and size limits", () => {
    expect(MAX_IMAGE_UPLOAD_MB).toBe(5);
    expect(MAX_IMAGE_UPLOAD_BYTES).toBe(5 * 1024 * 1024);
    expect(ACCEPTED_IMAGE_TYPES).toEqual(["image/jpeg", "image/png", "image/webp"]);
    expect(IMAGE_ACCEPT_ATTRIBUTE).toBe("image/jpeg,image/png,image/webp");
  });

  it("formats file sizes in KB and MB", () => {
    expect(formatFileSize(0)).toBe("0.1 KB");
    expect(formatFileSize(512)).toBe("0.5 KB");
    expect(formatFileSize(1024)).toBe("1.0 KB");
    expect(formatFileSize(1024 * 1024)).toBe("1.00 MB");
    expect(formatFileSize(1.5 * 1024 * 1024)).toBe("1.50 MB");
  });

  it("validates image types and sizes", () => {
    expect(validateImageFileType(new File(["x"], "foto.png", { type: "image/png" }))).toBeNull();
    expect(validateImageFileType(new File(["x"], "foto.webp", { type: "image/webp" }))).toBeNull();
    expect(validateImageFileType(new File(["x"], "foto.gif", { type: "image/gif" }))).toBe(
      "Format gambar harus JPG, PNG, atau WebP.",
    );

    expect(validateImageFile(makeFile("foto.jpg", "image/jpeg", 1024))).toBeNull();
    expect(validateImageFile(makeFile("foto.jpg", "image/jpeg", MAX_IMAGE_UPLOAD_BYTES))).toBeNull();
    expect(validateImageFile(makeFile("foto.jpg", "image/jpeg", MAX_IMAGE_UPLOAD_BYTES + 1))).toBe(
      "Ukuran gambar maksimal 5 MB.",
    );
    expect(validateImageFile(makeFile("foto.gif", "image/gif", 10))).toBe(
      "Format gambar harus JPG, PNG, atau WebP.",
    );
    expect(validateImageFileType(makeFile("foto.jpg", "image/jpeg", MAX_IMAGE_UPLOAD_BYTES + 1))).toBeNull();
  });
});

describe("compressImageFile", () => {
  it("returns small images unchanged and revokes the object URL", async () => {
    installFakeImage({ width: 800, height: 600 });
    const file = makeFile("foto.jpg", "image/jpeg", 100 * 1024);

    const result = await compressImageFile(file);

    expect(result.compressed).toBe(false);
    expect(result.file).toBe(file);
    expect(URL.createObjectURL).toHaveBeenCalledWith(file);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });

  it("resizes large images and re-encodes them as JPEG", async () => {
    installFakeImage({ width: 3000, height: 2000 });
    const ctx = { drawImage: vi.fn() };
    const calls: Array<{ type?: string; quality?: unknown }> = [];
    mockCanvas({ context: ctx, blobSizes: [100], calls });
    const file = makeFile("foto.jpg", "image/jpeg", 100 * 1024);

    const result = await compressImageFile(file);

    expect(result.compressed).toBe(true);
    expect(result.file.name).toBe("foto.jpg");
    expect(result.file.type).toBe("image/jpeg");
    expect(result.file).not.toBe(file);
    expect(ctx.drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1920, 1280);
    expect(calls).toEqual([{ type: "image/jpeg", quality: 0.9 }]);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });

  it("keeps PNG output for large PNG files that are still within the size limit", async () => {
    installFakeImage({ width: 800, height: 600 });
    const calls: Array<{ type?: string; quality?: unknown }> = [];
    mockCanvas({ blobSizes: [100], calls });
    const file = makeFile("foto.png", "image/png", 2 * 1024 * 1024);

    const result = await compressImageFile(file);

    expect(result.compressed).toBe(true);
    expect(result.file.name).toBe("foto.png");
    expect(result.file.type).toBe("image/png");
    expect(calls).toEqual([{ type: "image/png", quality: 0.92 }]);
  });

  it("retries lower JPEG qualities until the blob fits", async () => {
    installFakeImage({ width: 800, height: 600 });
    const calls: Array<{ type?: string; quality?: unknown }> = [];
    const { toBlob } = mockCanvas({
      blobSizes: [MAX_IMAGE_UPLOAD_BYTES + 1, 100],
      calls,
    });
    const file = makeFile("foto.jpg", "image/jpeg", 2 * 1024 * 1024);

    const result = await compressImageFile(file);

    expect(result.compressed).toBe(true);
    expect(toBlob).toHaveBeenCalledTimes(2);
    expect(calls.map((call) => call.quality)).toEqual([0.9, 0.84]);
  });

  it("fails when every compression attempt stays oversized", async () => {
    installFakeImage({ width: 800, height: 600 });
    const { toBlob } = mockCanvas({ blobSizes: [MAX_IMAGE_UPLOAD_BYTES + 1] });
    const file = makeFile("foto.jpg", "image/jpeg", 2 * 1024 * 1024);

    await expect(compressImageFile(file)).rejects.toThrow(
      "Gambar masih terlalu besar setelah dikompres. Maksimal 5 MB.",
    );
    expect(toBlob).toHaveBeenCalledTimes(6);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });

  it("supports custom size and dimension options", async () => {
    installFakeImage({ width: 400, height: 400 });
    mockCanvas({ blobSizes: [10] });
    const file = makeFile("foto.jpg", "image/jpeg", 70);

    const resized = await compressImageFile(file, { maxDimension: 200 });
    expect(resized.compressed).toBe(true);

    installFakeImage({ width: 100, height: 100 });
    const small = makeFile("kecil.jpg", "image/jpeg", 70);
    const resizedBySize = await compressImageFile(small, { maxBytes: 50 });
    expect(resizedBySize.compressed).toBe(true);
  });

  it("rejects when canvas is unavailable", async () => {
    installFakeImage({ width: 800, height: 600 });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const file = makeFile("foto.jpg", "image/jpeg", 2 * 1024 * 1024);

    await expect(compressImageFile(file)).rejects.toThrow(
      "Canvas tidak tersedia di browser ini.",
    );
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });

  it("rejects when the canvas cannot produce a blob", async () => {
    installFakeImage({ width: 800, height: 600 });
    mockCanvas({ blobSizes: [null] });
    const file = makeFile("foto.jpg", "image/jpeg", 2 * 1024 * 1024);

    await expect(compressImageFile(file)).rejects.toThrow("Gagal mengompres gambar.");
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });

  it("rejects when the image fails to load", async () => {
    installFakeImage({ width: 800, height: 600, fail: true });
    const file = makeFile("foto.jpg", "image/jpeg", 100);

    await expect(compressImageFile(file)).rejects.toThrow(
      "Gagal memuat gambar untuk diproses.",
    );
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });

  it("rejects unsupported types before creating an object URL", async () => {
    const file = new File(["x"], "foto.gif", { type: "image/gif" });

    await expect(compressImageFile(file)).rejects.toThrow(
      "Format gambar harus JPG, PNG, atau WebP.",
    );
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });
});
