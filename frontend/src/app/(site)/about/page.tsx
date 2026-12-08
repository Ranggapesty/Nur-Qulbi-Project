import { PageBanner } from "@/components/fragments/PageBanner";
import { Container } from "@/components/fragments/Container";
import { Text } from "@/components/atoms/Text";
import { generateSeo } from "@/lib/seo";
import { SITE } from "@/lib/constants";
import { getPublicContent } from "@/features/content/server";
import { getExternalUrl } from "@/lib/utils";

export const metadata = generateSeo({
  title: "Tentang Kami",
  description: `Kenali profil dan produk ${SITE.fullName}.`,
  path: "/about",
});

export default async function AboutPage() {
  const { content, error } = await getPublicContent();
  const mapsUrl = getExternalUrl(content?.mapsUrl);

  return (
    <>
      <PageBanner
        title={`Tentang ${content?.businessName ?? SITE.name}`}
        description={content?.tagline ?? "Kenali profil dan pilihan produk Nur'Qulbi."}
      />

      <Container size="narrow" className="py-14">
        {error && (
          <p role="alert" className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <Text variant="h3">Profil usaha</Text>
        <Text className="mt-4 whitespace-pre-line">
          {content?.aboutText ?? "Informasi profil usaha belum ditambahkan oleh admin."}
        </Text>

        <Text variant="h3" className="mt-10">
          Produk
        </Text>
        <Text className="mt-4">
          Katalog mencakup pilihan catering, nasi kotak, snack, dan kue kering. Ketersediaan
          serta detail produk dapat dilihat pada halaman katalog.
        </Text>

        {(content?.address || content?.operatingHours || mapsUrl) && (
          <>
            <Text variant="h3" className="mt-10">
              Kunjungi kami
            </Text>
            {content?.address && <Text className="mt-4">{content.address}</Text>}
            {content?.operatingHours && (
              <Text variant="small" className="mt-1">
                Jam operasional: {content.operatingHours}
              </Text>
            )}
            {mapsUrl && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block font-label text-label-sm text-brand-600 underline"
              >
                Buka lokasi di Google Maps
              </a>
            )}
          </>
        )}
      </Container>
    </>
  );
}
