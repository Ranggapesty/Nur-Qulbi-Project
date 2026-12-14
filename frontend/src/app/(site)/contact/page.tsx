import { PageBanner } from "@/components/fragments/PageBanner";
import { ContactInquirySection } from "@/components/organisms/ContactInquirySection";
import { generateSeo } from "@/lib/seo";
import { SITE } from "@/lib/constants";
import { getPublicContent } from "@/features/content/server";

export const dynamic = "force-dynamic";

export const metadata = generateSeo({
  title: "Hubungi Kami",
  description: `Hubungi ${SITE.fullName} untuk informasi produk dan layanan.`,
  path: "/contact",
});

export default async function ContactPage() {
  const { content, error } = await getPublicContent();

  return (
    <>
      <PageBanner
        title="Hubungi Kami"
        description={content?.tagline ?? "Hubungi Nur'Qulbi untuk informasi produk dan layanan."}
      />
      {error && (
        <p
          role="alert"
          className="mx-auto mt-5 max-w-3xl rounded-lg bg-red-50 px-4 py-3 font-body text-body-sm text-red-700"
        >
          {error}
        </p>
      )}
      <ContactInquirySection content={content} />
    </>
  );
}
