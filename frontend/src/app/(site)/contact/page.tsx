import { PageBanner } from "@/components/fragments/PageBanner";
import { ContactSection } from "@/components/organisms/ContactSection";
import { Container } from "@/components/fragments/Container";
import { Text } from "@/components/atoms/Text";
import { generateSeo } from "@/lib/seo";
import { SITE } from "@/lib/constants";
import { getPublicContent } from "@/features/content/server";
import { getExternalUrl } from "@/lib/utils";

export const metadata = generateSeo({
  title: "Contact",
  description: `Hubungi ${SITE.fullName} untuk informasi produk dan layanan.`,
  path: "/contact",
});

export default async function ContactPage() {
  const { content, error } = await getPublicContent();
  const mapsUrl = getExternalUrl(content?.mapsUrl);

  return (
    <>
      <PageBanner
        title="Hubungi Kami"
        description={content?.tagline ?? "Hubungi Nur'Qulbi untuk informasi produk dan layanan."}
      />

      <div className="border-b border-gray-100 bg-white">
        <ContactSection content={content} />
      </div>

      <Container size="narrow" className="py-14">
        {error && (
          <p role="alert" className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl bg-gray-50 p-5">
            <Text variant="h4">Alamat</Text>
            <Text variant="small" className="mt-2">
              {content?.address ?? "Alamat belum tersedia."}
            </Text>
          </div>
          <div className="rounded-xl bg-gray-50 p-5">
            <Text variant="h4">Jam Operasional</Text>
            <Text variant="small" className="mt-2">
              {content?.operatingHours ?? "Informasi jam operasional belum tersedia."}
            </Text>
          </div>
        </div>
        {mapsUrl && (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex rounded-full bg-brand-600 px-5 py-3 font-label text-label-sm text-white hover:bg-brand-700"
          >
            Buka Lokasi di Google Maps
          </a>
        )}
      </Container>
    </>
  );
}
