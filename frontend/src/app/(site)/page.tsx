import { ProductShowcase } from "@/components/organisms/ProductShowcase";
import { HeroSection } from "@/components/organisms/HeroSection";
import { StoreInfoSection } from "@/components/organisms/StoreInfoSection";
import { productsApi } from "@/features/products/services/productsApi";
import { getPublicContent } from "@/features/content/server";
import { ApiRequestError } from "@/services/apiClient";
import { PUBLIC_PRODUCT_CATEGORY_VALUES } from "@/lib/constants";

export const dynamic = "force-dynamic";

async function getProducts(): Promise<{ products: Awaited<ReturnType<typeof productsApi.list>>; error: string | null }> {
  try {
    const products = await productsApi.list();
    return {
      products: products.filter((product) =>
        PUBLIC_PRODUCT_CATEGORY_VALUES.some((category) => category === product.category)
      ),
      error: null,
    };
  } catch (error) {
    const message =
      error instanceof ApiRequestError
        ? error.message
        : "Tidak dapat menghubungi layanan backend.";
    return { products: [], error: `Katalog gagal dimuat: ${message}` };
  }
}

export default async function HomePage() {
  const [productResult, { content }] = await Promise.all([getProducts(), getPublicContent()]);
  return (
    <>
      <HeroSection content={content} />
      <ProductShowcase products={productResult.products} error={productResult.error} />
      <StoreInfoSection content={content} />
    </>
  );
}
