import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_PRODUCT_PHOTO_PRESET,
  FOOD_PHOTO_FILTER_PRESETS,
  applyPhotoAdjustments,
  createAdjustedPreviewUrl,
  getPresetValues,
  hasAdjustments,
  type FoodPhotoFilterPreset,
} from "@/lib/imageFilters";

function installFakeImage(width: number, height: number, fail = false) {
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

function createCanvasContext(options: {
  withPixelData?: boolean;
  toBlobResult?: "file" | "null";
  blobCalls?: Array<{ type?: string; quality?: unknown }>;
}) {
  const { withPixelData = true, toBlobResult = "file", blobCalls = [] } = options;
  const data = new Uint8ClampedArray([
    100, 100, 100, 255,
    250, 250, 250, 255,
    0, 0, 0, 255,
    20, 40, 60, 255,
  ]);
  const context: Record<string, unknown> = {
    filter: "none",
    drawImage: vi.fn(),
  };

  if (withPixelData) {
    context.getImageData = vi.fn(() => ({ data, width: 2, height: 2 }));
    context.putImageData = vi.fn();
  }

  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback, type, quality) => {
    blobCalls.push({ type, quality });
    if (toBlobResult === "null") {
      callback(null);
      return;
    }
    const blob = new Blob(["x"], { type: type ?? "image/jpeg" });
    Object.defineProperty(blob, "size", { value: 4 });
    callback(blob);
  });

  return { context, data };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("filter presets", () => {
  it("returns preset values with a safe fallback for unknown presets", () => {
    expect(DEFAULT_PRODUCT_PHOTO_PRESET).toBe("professional");
    expect(FOOD_PHOTO_FILTER_PRESETS.map((preset) => preset.value)).toEqual([
      "none",
      "natural",
      "professional",
      "warm-golden",
      "rustic-cafe",
      "custom",
    ]);
    expect(getPresetValues("professional")).toEqual({
      warmth: 20,
      tint: 4,
      saturation: 5,
      brilliance: 15,
      contrast: 8,
    });
    expect(getPresetValues("missing" as FoodPhotoFilterPreset)).toEqual({
      warmth: 0,
      tint: 0,
      saturation: 0,
      brilliance: 0,
      contrast: 0,
    });
  });

  it("detects whether adjustments are active", () => {
    expect(
      hasAdjustments({ warmth: 0, tint: 0, saturation: 0, brilliance: 0, contrast: 0 }),
    ).toBe(false);
    expect(
      hasAdjustments({ warmth: 0, tint: 0, saturation: 0, brilliance: 0, contrast: 1 }),
    ).toBe(true);
    expect(
      hasAdjustments({ warmth: 0, tint: 1, saturation: 0, brilliance: 0, contrast: 0 }),
    ).toBe(true);
  });
});

describe("applyPhotoAdjustments", () => {
  it("returns the original file when there are no adjustments", async () => {
    const file = new File(["x"], "foto.jpg", { type: "image/jpeg" });

    const result = await applyPhotoAdjustments(file, {
      warmth: 0,
      tint: 0,
      saturation: 0,
      brilliance: 0,
      contrast: 0,
    });

    expect(result).toBe(file);
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
  });

  it("applies canvas filters and pixel color adjustments for JPEG output", async () => {
    installFakeImage(2, 2);
    const blobCalls: Array<{ type?: string; quality?: unknown }> = [];
    const { context, data } = createCanvasContext({ blobCalls });
    const file = new File(["x"], "foto.jpg", { type: "image/jpeg" });

    const result = await applyPhotoAdjustments(file, getPresetValues("professional"));

    expect(data).toHaveLength(16);
    expect(context.drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 2, 2);
    expect(context.getImageData).toHaveBeenCalledWith(0, 0, 2, 2);
    expect(context.putImageData).toHaveBeenCalled();
    expect(data[0]).toBeGreaterThan(110);
    expect(data[1]).toBeGreaterThan(100);
    expect(data[2]).toBeLessThan(90);
    expect(data[4]).toBe(255);
    expect(data[5]).toBe(255);
    expect(data[6]).toBe(231);
    expect(data[8]).toBe(17);
    expect(data[9]).toBe(8);
    expect(data[10]).toBe(0);
    expect(context.filter).toBe("none");

    expect(result.name).toBe("foto-filtered.jpg");
    expect(result.type).toBe("image/jpeg");
    expect(blobCalls).toEqual([{ type: "image/jpeg", quality: 0.92 }]);
    expect(URL.createObjectURL).toHaveBeenCalledWith(file);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });

  it("normalizes PNG output without pixel manipulation when only canvas filters change", async () => {
    installFakeImage(1, 1);
    const blobCalls: Array<{ type?: string; quality?: unknown }> = [];
    const { context } = createCanvasContext({ withPixelData: false, blobCalls });
    const file = new File(["x"], "foto.png", { type: "image/png" });

    const result = await applyPhotoAdjustments(file, {
      warmth: 0,
      tint: 0,
      saturation: 10,
      brilliance: 0,
      contrast: 0,
    });

    expect(context.getImageData).toBeUndefined();
    expect(result.name).toBe("foto-filtered.png");
    expect(result.type).toBe("image/png");
    expect(blobCalls).toEqual([{ type: "image/png", quality: undefined }]);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });

  it("rejects when the canvas context is unavailable", async () => {
    installFakeImage(2, 2);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const file = new File(["x"], "foto.jpg", { type: "image/jpeg" });

    await expect(
      applyPhotoAdjustments(file, {
        warmth: 0,
        tint: 0,
        saturation: 5,
        brilliance: 0,
        contrast: 0,
      }),
    ).rejects.toThrow("Canvas tidak tersedia di browser ini.");
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });

  it("rejects when the image fails to load", async () => {
    installFakeImage(2, 2, true);
    const file = new File(["x"], "foto.jpg", { type: "image/jpeg" });

    await expect(
      applyPhotoAdjustments(file, {
        warmth: 0,
        tint: 0,
        saturation: 5,
        brilliance: 0,
        contrast: 0,
      }),
    ).rejects.toThrow("Gagal memuat gambar untuk diproses.");
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });

  it("rejects when the canvas cannot create a file", async () => {
    installFakeImage(2, 2);
    createCanvasContext({ withPixelData: false, toBlobResult: "null" });
    const file = new File(["x"], "foto.jpg", { type: "image/jpeg" });

    await expect(
      applyPhotoAdjustments(file, {
        warmth: 0,
        tint: 0,
        saturation: 5,
        brilliance: 0,
        contrast: 0,
      }),
    ).rejects.toThrow("Gagal memproses foto.");
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:test");
  });
});

describe("createAdjustedPreviewUrl", () => {
  it("returns a preview URL for the adjusted file", async () => {
    const file = new File(["x"], "foto.jpg", { type: "image/jpeg" });

    const preview = await createAdjustedPreviewUrl(file, {
      warmth: 0,
      tint: 0,
      saturation: 0,
      brilliance: 0,
      contrast: 0,
    });

    expect(preview).toBe("blob:test");
    expect(URL.createObjectURL).toHaveBeenCalledWith(file);
  });
});
