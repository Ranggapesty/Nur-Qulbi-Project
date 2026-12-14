import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/fragments/Container";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { Reveal } from "@/components/atoms/Reveal";
import { ProductDetailActions } from "@/components/organisms/ProductDetailActions";
import { productsApi } from "@/features/products/services/productsApi";
import { formatRupiah, getMediaUrl, getProductOrderUnit } from "@/lib/utils";
import { PRODUCT_CATEGORIES, PUBLIC_PRODUCT_CATEGORY_VALUES, SITE } from "@/lib/constants";
import { generateSeo } from "@/lib/seo";
import { Product } from "@/types/database";

export const dynamic = "force-dynamic";

interface Props {
  params: { slug: string };
}

function isPublicProduct(product: Product | null): product is Product {
  return Boolean(
    product && PUBLIC_PRODUCT_CATEGORY_VALUES.some((category) => category === product.category)
  );
}

async function loadProduct(slug: string): Promise<Product | null> {
  try {
    return await productsApi.getBySlug(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await loadProduct(params.slug);
  if (!isPublicProduct(product)) {
    return generateSeo({
      title: "Produk tidak ditemukan",
      description: "Produk yang Anda cari tidak tersedia.",
      path: `/products/${params.slug}`,
    });
  }

  return generateSeo({
    title: product.name,
    description:
      product.description ??
      `Pesan ${product.name} dari ${SITE.fullName}. Konfirmasi pesanan langsung via WhatsApp.`,
    path: `/products/${product.slug}`,
    image:
      product.imageUrl && /^https?:\/\//i.test(product.imageUrl) ? product.imageUrl : undefined,
  });
}

export default async function ProductDetailPage({ params }: Props) {
  const product = await loadProduct(params.slug);

  if (!isPublicProduct(product)) {
    return (
      <Container size="narrow" className="py-24 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-600">
          <Icon name="package" size={28} />
        </span>
        <Text variant="h2" className="mt-4">
          Produk tidak ditemukan
        </Text>
        <Text className="mt-2">Produk yang Anda cari tidak tersedia.</Text>
        <Link href="/products" className="mt-6 inline-block">
          <Button variant="outline">
            <Icon name="arrow-right" size={16} className="rotate-180" />
            Kembali ke katalog
          </Button>
        </Link>
      </Container>
    );
  }

  const imageUrl = getMediaUrl(product.imageUrl);
  const categoryLabel =
    PRODUCT_CATEGORIES.find((category) => category.value === product.category)?.label ??
    product.category?.replace("-", " ");
  const orderUnit = getProductOrderUnit(product.category);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? undefined,
    category: categoryLabel,
    ...(imageUrl ? { image: imageUrl } : {}),
    ...(product.price != null
      ? {
          offers: {
            "@type": "Offer",
            price: product.price,
            priceCurrency: "IDR",
            availability: "https://schema.org/InStock",
            url: `${SITE.url}/products/${product.slug}`,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="relative overflow-hidden bg-canvas">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-100/50 blur-3xl"
        />
        <Container size="wide" className="relative py-7 md:py-10">
          <nav aria-label="Breadcrumb" className="mb-5">
            <Link
              href="/products"
              className="focus-ring inline-flex items-center gap-1.5 rounded-full font-body text-body-sm text-ink-variant transition-colors hover:text-brand-600"
            >
              <Icon name="arrow-right" size={14} className="rotate-180" />
              Semua produk
            </Link>
          </nav>

          <div className="grid gap-6 lg:grid-cols-[1.05fr_.95fr] lg:gap-10">
            <Reveal>
              <div className="surface-card overflow-hidden p-2.5 sm:p-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-mint">
                  {imageUrl ? (
                    <ResponsiveImage
                      src={imageUrl}
                      mediaPath={product.imageUrl}
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      alt={product.name}
                      width={800}
                      height={600}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-brand-400">
                      <Icon name="image" size={48} />
                    </div>
                  )}
                  {product.category && (
                    <span className="absolute left-3 top-3">
                      <Badge tone="brand">{categoryLabel}</Badge>
                    </span>
                  )}
                </div>
              </div>
            </Reveal>

            <Reveal delay={90} className="lg:sticky lg:top-24 lg:self-start">
              <div className="surface-card p-5 sm:p-6">
                <h1 className="font-display text-display-md font-bold text-balance text-ink">
                  {product.name}
                </h1>
                <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-headline-md font-semibold tabular-nums text-brand-700">
                    {formatRupiah(product.price)}
                  </span>
                  {product.minOrder != null && (
                    <span className="font-body text-body-sm text-ink-variant">
                      · minimal {product.minOrder} {orderUnit}
                    </span>
                  )}
                </div>

                {product.description && (
                  <p className="mt-4 whitespace-pre-line font-body text-body-md leading-7 text-ink-variant text-pretty">
                    {product.description}
                  </p>
                )}

                <ul className="mt-5 grid gap-2 rounded-xl bg-canvas/80 p-3 sm:grid-cols-2">
                  {[
                    "Dibuat sesuai pesanan",
                    "Konfirmasi via WhatsApp",
                    "Tanpa pembayaran di muka",
                    "Bisa konsultasi jumlah",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 font-body text-body-sm text-ink-variant"
                    >
                      <Icon name="check-circle" size={15} className="shrink-0 text-brand-500" />
                      {item}
                    </li>
                  ))}
                </ul>

                <ProductDetailActions product={product} />
              </div>
            </Reveal>
          </div>
        </Container>
      </div>
    </>
  );
}
