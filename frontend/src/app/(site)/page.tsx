import { HeroSection } from "@/components/organisms/HeroSection";
import { ProductShowcase } from "@/components/organisms/ProductShowcase";
import { AboutSection } from "@/components/organisms/AboutSection";
import { CredibilitySection } from "@/components/organisms/CredibilitySection";
import { TestimonialsFaqSection } from "@/components/organisms/TestimonialsFaqSection";
import { ContactInquirySection } from "@/components/organisms/ContactInquirySection";
import { productsApi } from "@/features/products/services/productsApi";
import { getPublicContent } from "@/features/content/server";
import {
  getPublicCertificates,
  getPublicFaqs,
  getPublicGallery,
  getPublicTestimonials,
  getPublicTimeline,
} from "@/features/landing/server";
import { ApiRequestError } from "@/services/apiClient";
import { generateSeo } from "@/lib/seo";
import { PUBLIC_PRODUCT_CATEGORY_VALUES, SITE } from "@/lib/constants";

export const metadata = generateSeo({
  description: SITE.description,
  path: "/",
});

async function getProducts(): Promise<{
  products: Awaited<ReturnType<typeof productsApi.list>>;
  error: string | null;
}> {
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
  const [productResult, { content }, timeline, certificates, testimonials, faqs, gallery] =
    await Promise.all([
      getProducts(),
      getPublicContent(),
      getPublicTimeline(),
      getPublicCertificates(),
      getPublicTestimonials(),
      getPublicFaqs(),
      getPublicGallery(),
    ]);

  const socialLinks = [
    content?.facebookUrl,
    content?.instagramUrl,
    content?.tiktokUrl,
    content?.linktreeUrl,
    content?.websiteUrl,
  ].filter((url): url is string => Boolean(url && /^https?:\/\//i.test(url)));

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "FoodEstablishment",
    name: content?.businessName ?? SITE.fullName,
    description: content?.aboutText ?? SITE.description,
    url: SITE.url,
    ...(content?.whatsappNumber
      ? {
          telephone: content.whatsappNumber.startsWith("+")
            ? content.whatsappNumber
            : `+${content.whatsappNumber}`,
        }
      : {}),
    ...(content?.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: content.address,
            addressLocality: "Semarang",
            addressCountry: "ID",
          },
        }
      : {}),
    ...(content?.establishedYear ? { foundingDate: String(content.establishedYear) } : {}),
    ...(socialLinks.length > 0 ? { sameAs: socialLinks } : {}),
    servesCuisine: "Indonesian",
    ...(content?.operatingHours ? { openingHours: content.operatingHours } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroSection
        content={content}
        productCount={productResult.products.length}
      />
      <ProductShowcase products={productResult.products} error={productResult.error} />
      <AboutSection content={content} events={timeline.items} />
      <CredibilitySection
        certificates={certificates.items}
        gallery={gallery.items}
      />
      <TestimonialsFaqSection
        testimonials={testimonials.items}
        faqs={faqs.items}
        content={content}
      />
      <ContactInquirySection content={content} />
    </>
  );
}
