"use client";

import Link from "next/link";
import { useState } from "react";
import { Container } from "@/components/fragments/Container";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Icon } from "@/components/atoms/Icon";
import { Spinner } from "@/components/atoms/Spinner";
import { ProductOrderDialog } from "@/components/organisms/ProductOrderDialog";
import { useProduct } from "@/features/products/hooks/useProduct";
import { formatRupiah, getMediaUrl, getProductOrderUnit } from "@/lib/utils";
import { PRODUCT_CATEGORIES, PUBLIC_PRODUCT_CATEGORY_VALUES } from "@/lib/constants";

interface Props {
  params: { slug: string };
}

export default function ProductDetailPage({ params }: Props) {
  const { slug } = params;
  const { product, loading, error } = useProduct(slug);
  const [orderOpen, setOrderOpen] = useState(false);

  if (loading) {
    return (
      <Container className="flex justify-center py-24">
        <Spinner size="lg" label="Memuat produk" />
      </Container>
    );
  }

  const isPublicCatalogProduct =
    product &&
    PUBLIC_PRODUCT_CATEGORY_VALUES.some((category) => category === product.category);

  if (error || !product || !isPublicCatalogProduct) {
    return (
      <Container size="narrow" className="py-24 text-center">
        <Text variant="h2">Produk tidak ditemukan</Text>
        <Text className="mt-3">{error ?? "Produk yang Anda cari tidak tersedia."}</Text>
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

  return (
    <>
      <Container className="py-12">
        <Link
          href="/products"
          className="mb-6 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-600"
        >
          <Icon name="arrow-right" size={14} className="rotate-180" />
          Semua Produk
        </Link>

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-400">
                <Icon name="image" size={48} />
              </div>
            )}
          </div>

          <div>
            {product.category && <Badge tone="brand">{categoryLabel}</Badge>}
            <Text variant="h1" className="mt-3">
              {product.name}
            </Text>
            <Text variant="h3" className="mt-4 text-brand-600">
              {formatRupiah(product.price)}
            </Text>
            {product.minOrder != null && (
              <Text variant="small" className="mt-2">
                Minimal pesanan: {product.minOrder} {orderUnit}
              </Text>
            )}

            {product.description && (
              <Text className="mt-6 whitespace-pre-line">{product.description}</Text>
            )}

            <div className="mt-8">
              <Button size="lg" onClick={() => setOrderOpen(true)}>
                <Icon name="whatsapp" size={18} />
                Pesan via WhatsApp
              </Button>
              <Text variant="small" className="mt-3">
                Pilih jumlah pesanan, lalu lanjutkan langsung ke WhatsApp. Tidak ada checkout
                di website.
              </Text>
            </div>
          </div>
        </div>
      </Container>
      {orderOpen && (
        <ProductOrderDialog product={product} onClose={() => setOrderOpen(false)} />
      )}
    </>
  );
}
