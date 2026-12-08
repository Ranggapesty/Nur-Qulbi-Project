import { HeroSection } from "@/components/organisms/HeroSection";
import { ProductShowcase } from "@/components/organisms/ProductShowcase";
import { BenefitsStrip } from "@/components/organisms/BenefitsStrip";
import { EstimatorSection } from "@/components/organisms/EstimatorSection";
import { ProductDetailModal } from "@/components/organisms/ProductDetailModal";
import { CardTilt } from "@/components/fragments/CardTilt";
import { DetailModalProvider } from "@/features/showcase/detailModal";
import { productsApi } from "@/features/products/services/productsApi";

export const revalidate = 300;

async function getProducts() {
  try {
    return await productsApi.list();
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const products = await getProducts();

  return (
    <DetailModalProvider>
      <CardTilt />

      {/* Soft mint backdrop circle (hero accent) — ukuran per device seperti referensi */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/3 w-[340px] h-[340px] md:-top-20 md:-translate-x-1/4 md:w-[480px] md:h-[480px] lg:-top-24 lg:w-[680px] lg:h-[680px] rounded-full bg-mint z-0"
      />

      <HeroSection />

      <div className="relative z-10 mx-auto max-w-7xl px-gutter-md md:px-gutter-lg lg:px-gutter-xl pb-12 md:pb-16 lg:pb-section">
        <ProductShowcase products={products} />
        <BenefitsStrip />
        <EstimatorSection products={products} />
      </div>

      <ProductDetailModal />
    </DetailModalProvider>
  );
}
