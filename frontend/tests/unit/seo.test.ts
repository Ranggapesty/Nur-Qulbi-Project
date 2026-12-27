import { describe, expect, it } from "vitest";
import { generateSeo } from "@/lib/seo";

describe("generateSeo", () => {
  it("builds canonical, Open Graph, and Twitter metadata for a public page", () => {
    const metadata = generateSeo({
      title: "Menu Catering",
      description: "Pilihan menu catering Semarang.",
      path: "/products",
    });

    expect(metadata.title).toBe("Menu Catering | Nur'Qulbi Catering");
    expect(metadata.description).toBe("Pilihan menu catering Semarang.");
    expect(metadata.alternates).toEqual({
      canonical: "http://localhost:3000/products",
    });
    expect(metadata.openGraph).toMatchObject({
      title: "Menu Catering | Nur'Qulbi Catering",
      description: "Pilihan menu catering Semarang.",
      url: "http://localhost:3000/products",
      images: [
        {
          url: "http://localhost:3000/opengraph-image",
          width: 1200,
          height: 630,
        },
      ],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: ["http://localhost:3000/opengraph-image"],
    });
  });

  it("uses the default title/description and accepts an absolute image URL", () => {
    const metadata = generateSeo({
      image: "https://cdn.example.test/og.webp",
    });

    expect(metadata.title).toBe("Nur'Qulbi Catering — Serving delicious food since 1994");
    expect(metadata.alternates).toEqual({ canonical: "http://localhost:3000" });
    expect(metadata.openGraph).toMatchObject({
      images: [{ url: "https://cdn.example.test/og.webp" }],
    });
    expect(metadata.twitter).toMatchObject({
      images: ["https://cdn.example.test/og.webp"],
    });
  });
});
