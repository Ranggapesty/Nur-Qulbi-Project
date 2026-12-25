import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/fragments/Container";
import { Badge } from "@/components/atoms/Badge";
import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { Reveal } from "@/components/atoms/Reveal";
import { ProductCard } from "@/components/molecules/ProductCard";
import { FoodIllustration } from "@/components/molecules/FoodIllustration";
import { ProductDetailActions } from "@/components/organisms/ProductDetailActions";
import { productsApi } from "@/features/products/services/productsApi";
import { formatRupiah, getMediaUrl, getProductOrderUnit } from "@/lib/utils";
import {
  PRODUCT_CATEGORIES,
  PUBLIC_PRODUCT_CATEGORY_VALUES,
  SITE,
} from "@/lib/constants";
import { generateSeo } from "@/lib/seo";
import { Product } from "@/types/database";

interface Props {
  params: Promise<{ slug: string }>;
}

function isPublicProduct(product: Product | null): product is Product {
  return Boolean(
    product &&
      PUBLIC_PRODUCT_CATEGORY_VALUES.some(
        (category) => category === product.category
      )
  );
}

async function loadProduct(slug: string): Promise<Product | null> {
  try {
    return await productsApi.getBySlug(slug);
  } catch {
    return null;
  }
}

async function loadRelatedProducts(product: Product): Promise<Product[]> {
  try {
    const products = await productsApi.list();
    return products
      .filter(
        (item) =>
          item.id !== product.id &&
          item.category === product.category &&
          PUBLIC_PRODUCT_CATEGORY_VALUES.some(
            (category) => category === item.category
          )
      )
      .slice(0, 3);
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await loadProduct(slug);
  if (!isPublicProduct(product)) {
    return generateSeo({
      title: "Produk tidak ditemukan",
      description: "Produk yang Anda cari tidak tersedia.",
      path: `/products/${slug}`,
    });
  }

  return generateSeo({
    title: product.name,
    description:
      product.description ??
      `Pesan ${product.name} dari ${SITE.fullName}. Konfirmasi pesanan langsung via WhatsApp.`,
    path: `/products/${product.slug}`,
    image:
      product.imageUrl && /^https?:\/\//i.test(product.imageUrl)
        ? product.imageUrl
        : undefined,
  });
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = await loadProduct(slug);

  if (!isPublicProduct(product)) {
    notFound();
  }

  const relatedProducts = await loadRelatedProducts(product);
  const imageUrl = getMediaUrl(product.imageUrl);
  const categoryLabel =
    PRODUCT_CATEGORIES.find((category) => category.value === product.category)
      ?.label ?? product.category?.replace("-", " ");
  const orderUnit = getProductOrderUnit(product.category);
  const illustrationVariant = product.category === "snack" ? "snack" : "boxed-meal";

  const infoTiles = [
    {
      label: "Minimal pesanan",
      value:
        product.minOrder != null ? `${product.minOrder} ${orderUnit}` : "Fleksibel",
      icon: "package" as const,
    },
    {
      label: "Satuan",
      value: `Per ${orderUnit}`,
      icon: "restaurant" as const,
    },
    {
      label: "Kategori",
      value: categoryLabel ?? "Menu",
      icon: "sparkles" as const,
    },
    ...(product.calories != null
      ? [
          {
            label: "Kalori",
            value: `${product.calories} kkal`,
            icon: "check-circle" as const,
          },
        ]
      : []),
  ];

  const steps = [
    {
      title: "Pilih jumlah",
      description: `Tentukan jumlah pesanan dalam satuan ${orderUnit} sesuai kebutuhan acara.`,
    },
    {
      title: "Kirim via WhatsApp",
      description: "Pesan otomatis terisi detail menu dan jumlah, lalu lanjutkan ke admin.",
    },
    {
      title: "Konfirmasi admin",
      description: "Admin mengonfirmasi ketersediaan, jadwal, dan total harga pesanan Anda.",
    },
  ];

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
          className="pointer-events-none absolute inset-x-0 top-0 h-[26rem] bg-[radial-gradient(60%_70%_at_75%_0%,rgba(0,112,74,0.13),transparent_70%),radial-gradient(45%_55%_at_10%_10%,rgba(220,232,190,0.35),transparent_70%)]"
        />
        <Container size="wide" className="relative py-6 md:py-10">
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 font-body text-body-sm text-ink-variant">
              <li>
                <Link
                  href="/"
                  className="focus-ring rounded-full transition-colors hover:text-brand-700"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden className="text-ink-variant/50">
                /
              </li>
              <li>
                <Link
                  href="/products"
                  className="focus-ring rounded-full transition-colors hover:text-brand-700"
                >
                  Produk
                </Link>
              </li>
              <li aria-hidden className="text-ink-variant/50">
                /
              </li>
              <li className="max-w-[12rem] truncate font-medium text-ink sm:max-w-xs">
                {product.name}
              </li>
            </ol>
          </nav>

          <div className="grid gap-6 lg:grid-cols-[1.06fr_.94fr] lg:gap-10">
            <Reveal>
              <div className="lg:sticky lg:top-24">
                <div className="surface-card group overflow-hidden p-2.5 sm:p-3">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-mint">
                    {imageUrl ? (
                      <ResponsiveImage
                        src={imageUrl}
                        mediaPath={product.imageUrl}
                        sizes="(min-width: 1024px) 52vw, 100vw"
                        alt={product.name}
                        width={960}
                        height={720}
                        fetchPriority="high"
                        className="h-full w-full object-cover transition-transform duration-700 ease-surface-enter group-hover:scale-[1.035]"
                      />
                    ) : (
                      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,#fff_0%,#e6f4ee_70%)] px-8">
                        <FoodIllustration
                          variant={illustrationVariant}
                          className="dish-3d w-full max-w-[380px] transition-transform duration-500 group-hover:scale-105 group-hover:rotate-1"
                        />
                      </div>
                    )}
                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/20 via-transparent to-transparent" />
                    {categoryLabel && (
                      <span className="absolute left-3 top-3 sm:left-4 sm:top-4">
                        <Badge tone="brand">{categoryLabel}</Badge>
                      </span>
                    )}
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 font-label text-label-sm uppercase text-brand-700 shadow-soft backdrop-blur-sm sm:bottom-4 sm:left-4">
                      <Icon name="sparkles" size={14} />
                      Dibuat sesuai pesanan
                    </span>
                  </div>
                </div>

                <div className="mt-4 hidden grid-cols-3 gap-3 sm:grid">
                  {[
                    { icon: "check-circle" as const, label: "Halal & higienis" },
                    { icon: "users" as const, label: "Bisa konsultasi jumlah" },
                    { icon: "whatsapp" as const, label: "Konfirmasi cepat" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-2 rounded-xl border border-hairline bg-white/80 px-3 py-2.5 font-body text-body-sm text-ink-variant"
                    >
                      <Icon
                        name={item.icon}
                        size={16}
                        className="shrink-0 text-brand-600"
                      />
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal delay={90} className="lg:sticky lg:top-24 lg:self-start">
              <div className="relative overflow-hidden rounded-[1.75rem] border border-hairline bg-white p-5 shadow-soft-lg sm:p-7">
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full bg-brand-100/70"
                />
                <div className="relative">
                  <span className="font-label text-label-sm uppercase tracking-[.16em] text-brand-600">
                    Detail menu
                  </span>
                  <h1 className="mt-2 font-display text-display-md font-bold text-balance text-ink">
                    {product.name}
                  </h1>

                  <div className="mt-3.5 flex flex-wrap items-end gap-x-3 gap-y-1">
                    <span className="font-mono text-headline-md font-semibold tabular-nums text-brand-700">
                      {formatRupiah(product.price)}
                    </span>
                    <span className="pb-0.5 font-body text-body-sm text-ink-variant">
                      / {orderUnit}
                    </span>
                    {product.minOrder != null && (
                      <span className="ml-auto rounded-full bg-brand-50 px-3 py-1 font-label text-[11px] uppercase text-brand-700">
                        Min. {product.minOrder} {orderUnit}
                      </span>
                    )}
                  </div>

                  {product.description && (
                    <p className="mt-4 whitespace-pre-line font-body text-body-md leading-7 text-ink-variant text-pretty">
                      {product.description}
                    </p>
                  )}

                  <dl className="mt-5 grid grid-cols-2 gap-2.5">
                    {infoTiles.map((tile) => (
                      <div
                        key={tile.label}
                        className="rounded-xl border border-hairline bg-canvas/70 p-3"
                      >
                        <dt className="flex items-center gap-1.5 font-label text-[10px] uppercase tracking-wide text-ink-variant">
                          <Icon name={tile.icon} size={13} className="text-brand-500" />
                          {tile.label}
                        </dt>
                        <dd className="mt-1 break-words font-body text-body-sm font-semibold text-ink">
                          {tile.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <ul className="mt-5 grid gap-2 rounded-xl bg-brand-50/50 p-3 sm:grid-cols-2">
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
                        <Icon
                          name="check-circle"
                          size={15}
                          className="shrink-0 text-brand-500"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>

                  <ProductDetailActions product={product} />
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-12 md:mt-16">
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm uppercase tracking-[.16em] text-brand-600">
                Mudah & tanpa ribet
              </span>
              <h2 className="font-display text-headline-lg font-bold text-ink">
                Cara memesan menu ini.
              </h2>
            </div>
            <ol className="mt-5 grid gap-3 sm:grid-cols-3">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="relative overflow-hidden rounded-2xl border border-hairline bg-white p-5 shadow-soft transition-all duration-300 ease-surface-enter hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft-lg"
                >
                  <span className="font-mono text-mono-sm font-semibold text-brand-400">
                    0{index + 1}
                  </span>
                  <h3 className="mt-2 font-headline text-title-md font-bold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 font-body text-body-sm leading-6 text-ink-variant">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </Reveal>

          {relatedProducts.length > 0 && (
            <div className="mt-12 md:mt-16">
              <Reveal className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="font-label text-label-sm uppercase tracking-[.16em] text-brand-600">
                    Masih satu kategori
                  </span>
                  <h2 className="mt-1 font-display text-headline-lg font-bold text-ink">
                    Menu lainnya.
                  </h2>
                </div>
                <Link
                  href="/products"
                  className="focus-ring inline-flex items-center gap-1.5 self-start rounded-full border border-hairline bg-white px-4 py-2 font-label text-label-sm uppercase text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:text-brand-700"
                >
                  Lihat semua menu
                  <Icon name="arrow-right" size={14} />
                </Link>
              </Reveal>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {relatedProducts.map((item, index) => (
                  <Reveal key={item.id} delay={index * 70}>
                    <ProductCard product={item} />
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </Container>
      </div>
    </>
  );
}
