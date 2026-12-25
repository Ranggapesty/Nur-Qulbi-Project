import { describe, expect, it } from "vitest";
import {
  cn,
  formatDate,
  formatRupiah,
  formatRupiahInput,
  getExternalUrl,
  getMediaSrcSet,
  getMediaUrl,
  getProductOrderUnit,
  getWhatsAppUrl,
  parseRupiahInput,
} from "@/lib/utils";
import { getSocialLinks } from "@/lib/social";
import { makeContent } from "../mocks/fixtures";

describe("cn", () => {
  it("merges conditional and conflicting Tailwind classes", () => {
    const result = cn("px-2 py-1", "px-4", false && "hidden", { "text-red-500": true });
    expect(result).not.toContain("px-2");
    expect(result).toContain("px-4");
    expect(result).toContain("py-1");
    expect(result).toContain("text-red-500");
  });
});

describe("currency helpers", () => {
  it("formats rupiah with an Indonesian currency format or a fallback label", () => {
    expect(formatRupiah(45000)).toMatch(/^Rp/);
    expect(formatRupiah(45000)).toContain("45.000");
    expect(formatRupiah(0)).toContain("0");
    expect(formatRupiah(null)).toBe("Hubungi kami");
    expect(formatRupiah(undefined)).toBe("Hubungi kami");
  });

  it("parses digit input and strips leading zeroes", () => {
    expect(parseRupiahInput("Rp 25.000")).toBe("25000");
    expect(parseRupiahInput("0012500")).toBe("12500");
    expect(parseRupiahInput("abc")).toBe("");
    expect(parseRupiahInput(null)).toBe("");
    expect(parseRupiahInput(undefined)).toBe("");
    expect(parseRupiahInput(45000)).toBe("45000");
  });

  it("formats rupiah input with dot thousand separators", () => {
    expect(formatRupiahInput("25000")).toBe("25.000");
    expect(formatRupiahInput(1_250_000)).toBe("1.250.000");
    expect(formatRupiahInput("000")).toBe("0");
    expect(formatRupiahInput("")).toBe("");
    expect(formatRupiahInput(null)).toBe("");
    expect(formatRupiahInput(undefined)).toBe("");
  });
});

describe("date helper", () => {
  it("formats dates in Indonesian", () => {
    expect(formatDate(new Date(2026, 0, 5, 12))).toBe("5 Januari 2026");
  });
});

describe("URL helpers", () => {
  it("resolves media paths against the API URL and rejects unsafe protocols", () => {
    expect(getMediaUrl("/uploads/foto.webp")).toBe("http://localhost:4000/uploads/foto.webp");
    expect(getMediaUrl("https://cdn.example.com/foto.webp")).toBe(
      "https://cdn.example.com/foto.webp",
    );
    expect(getMediaUrl("javascript:alert(1)")).toBeNull();
    expect(getMediaUrl("http://[")).toBeNull();
    expect(getMediaUrl(null)).toBeNull();
    expect(getMediaUrl(undefined)).toBeNull();
    expect(getMediaUrl("")).toBeNull();
  });

  it("builds responsive srcsets only for uploaded WebP files", () => {
    const srcSet = getMediaSrcSet("/uploads/foto.webp");
    expect(srcSet).toContain("http://localhost:4000/uploads/foto-320.webp 320w");
    expect(srcSet).toContain("http://localhost:4000/uploads/foto-640.webp 640w");
    expect(srcSet).toContain("http://localhost:4000/uploads/foto-1200.webp 1200w");
    expect(srcSet).toContain("http://localhost:4000/uploads/foto.webp 1920w");

    expect(getMediaSrcSet("/uploads/foto.jpg")).toBeNull();
    expect(getMediaSrcSet("/images/foto.webp")).toBeNull();
    expect(getMediaSrcSet(null)).toBeNull();
    expect(getMediaSrcSet(undefined)).toBeNull();
  });

  it("validates external URLs", () => {
    expect(getExternalUrl("https://example.com")).toBe("https://example.com/");
    expect(getExternalUrl("http://example.com/path?q=1")).toBe("http://example.com/path?q=1");
    expect(getExternalUrl("javascript:alert(1)")).toBeNull();
    expect(getExternalUrl("not-a-url")).toBeNull();
    expect(getExternalUrl(null)).toBeNull();
    expect(getExternalUrl("")).toBeNull();
  });

  it("builds WhatsApp URLs with normalized numbers and encoded messages", () => {
    expect(getWhatsAppUrl("0812-3456-7890")).toBe("https://wa.me/6281234567890");
    expect(getWhatsAppUrl("812345678")).toBe("https://wa.me/62812345678");
    expect(getWhatsAppUrl("+62 812 3456 7890")).toBe("https://wa.me/6281234567890");
    expect(getWhatsAppUrl("0812345678", "Halo dunia & co")).toBe(
      "https://wa.me/62812345678?text=Halo%20dunia%20%26%20co",
    );
    expect(getWhatsAppUrl("12345")).toBeNull();
    expect(getWhatsAppUrl(null)).toBeNull();
    expect(getWhatsAppUrl(undefined)).toBeNull();
  });
});

describe("product order unit", () => {
  it("maps categories to order units", () => {
    expect(getProductOrderUnit("boxed-meal")).toBe("box");
    expect(getProductOrderUnit("snack")).toBe("box");
    expect(getProductOrderUnit("buffet")).toBe("porsi");
    expect(getProductOrderUnit("catering")).toBe("porsi");
    expect(getProductOrderUnit("unknown")).toBe("paket");
    expect(getProductOrderUnit(null)).toBe("paket");
  });
});

describe("social links", () => {
  it("returns all configured social links in a stable order", () => {
    const content = makeContent({
      facebookUrl: "https://facebook.com/nurqulbi",
      tiktokUrl: "https://tiktok.com/@nurqulbi",
      linktreeUrl: "https://linktr.ee/nurqulbi",
      websiteUrl: "https://nurqulbi.example.com",
    });

    const links = getSocialLinks(content);
    expect(links.map((link) => link.key)).toEqual([
      "whatsapp",
      "facebook",
      "instagram",
      "tiktok",
      "linktree",
      "maps",
      "website",
    ]);
    expect(links.find((link) => link.key === "whatsapp")?.href).toBe(
      "https://wa.me/628123456789",
    );
    expect(links.find((link) => link.key === "maps")?.href).toBe(
      "https://maps.google.com/?q=Banyumanik",
    );
    expect(links.find((link) => link.key === "website")?.icon).toBe("external-link");
  });

  it("falls back to an address search for maps and filters invalid or empty links", () => {
    const addressOnly = makeContent({
      whatsappNumber: null,
      facebookUrl: null,
      instagramUrl: null,
      mapsUrl: null,
      address: "Banyumanik, Semarang",
    });

    const links = getSocialLinks(addressOnly);
    expect(links).toHaveLength(1);
    expect(links[0]).toMatchObject({
      key: "maps",
      href: "https://www.google.com/maps/search/?api=1&query=Banyumanik%2C%20Semarang",
    });

    expect(getSocialLinks(null)).toEqual([]);
    expect(getSocialLinks(undefined)).toEqual([]);
    expect(
      getSocialLinks(
        makeContent({
          whatsappNumber: "123",
          facebookUrl: "javascript:alert(1)",
          instagramUrl: "not-a-url",
          mapsUrl: null,
          address: null,
        }),
      ),
    ).toEqual([]);
  });
});
