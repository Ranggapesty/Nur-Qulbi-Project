import type { MetadataRoute } from "next";
import { SITE, PUBLIC_PRODUCT_CATEGORY_VALUES } from "@/lib/constants";
import { productsApi } from "@/features/products/services/productsApi";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const routes: MetadataRoute.Sitemap = [
    { url: SITE.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/products`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/gallery`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  try {
    const products = await productsApi.list();
    for (const product of products) {
      if (!PUBLIC_PRODUCT_CATEGORY_VALUES.some((value) => value === product.category)) continue;
      routes.push({
        url: `${SITE.url}/products/${product.slug}`,
        lastModified: new Date(product.updatedAt),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch {
    // Backend unavailable: still return static routes.
  }

  return routes;
}
