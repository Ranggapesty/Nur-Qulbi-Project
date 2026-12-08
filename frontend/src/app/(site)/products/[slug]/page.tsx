"use client";

import { use } from "react";
import Link from "next/link";
import { Container } from "@/components/fragments/Container";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Icon } from "@/components/atoms/Icon";
import { Spinner } from "@/components/atoms/Spinner";
import { useProduct } from "@/features/products/hooks/useProduct";
import { formatRupiah } from "@/lib/utils";
import { SITE } from "@/lib/constants";

interface Props {
  params: Promise<{ slug: string }>;
}

export default function ProductDetailPage({ params }: Props) {
  const { slug } = use(params);
  const { product, loading, error } = useProduct(slug);

  if (loading) {
    return (
      <Container className="flex justify-center py-24">
        <Spinner size="lg" label="Loading product" />
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container size="narrow" className="py-24 text-center">
        <Text variant="h2">Product not found</Text>
        <Text className="mt-3">{error ?? "The product you are looking for does not exist."}</Text>
        <Link href="/products" className="mt-6 inline-block">
          <Button variant="outline">
            <Icon name="arrow-right" size={16} className="rotate-180" />
            Back to products
          </Button>
        </Link>
      </Container>
    );
  }

  const waMessage = encodeURIComponent(
    `Hello, I'm interested in "${product.name}" (${SITE.name}).`
  );

  return (
    <Container className="py-12">
      <Link
        href="/products"
        className="mb-6 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-brand-600"
      >
        <Icon name="arrow-right" size={14} className="rotate-180" />
        All products
      </Link>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-400">
              <Icon name="image" size={48} />
            </div>
          )}
        </div>

        <div>
          {product.category && <Badge tone="brand">{product.category.replace("-", " ")}</Badge>}
          <Text variant="h1" className="mt-3">
            {product.name}
          </Text>
          <Text variant="h3" className="mt-4 text-brand-600">
            {formatRupiah(product.price)}
          </Text>

          {product.description && (
            <Text className="mt-6 whitespace-pre-line">{product.description}</Text>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${SITE.whatsappNumber}?text=${waMessage}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg">
                <Icon name="whatsapp" size={18} />
                Order via WhatsApp
              </Button>
            </a>
            <Link href="/contact">
              <Button size="lg" variant="outline">
                Contact us
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}
