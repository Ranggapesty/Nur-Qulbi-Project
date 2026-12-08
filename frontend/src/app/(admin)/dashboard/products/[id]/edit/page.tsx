"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { ProductForm, ProductFormData } from "@/components/organisms/ProductForm";
import { Text } from "@/components/atoms/Text";
import { Spinner } from "@/components/atoms/Spinner";
import { productsApi } from "@/features/products/services/productsApi";
import { Product } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";

interface Props {
  params: Promise<{ id: string }>;
}

export default function EditProductPage({ params }: Props) {
  const { id } = use(params);
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    productsApi
      .list()
      .then((list) => {
        if (cancelled) return;
        const found = list.find((p) => p.id === id);
        if (found) setProduct(found);
        else setError("Product not found");
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSubmit(data: ProductFormData) {
    setSubmitting(true);
    setError(null);
    try {
      await productsApi.update(id, data);
      router.push("/dashboard/products");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to update product");
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" label="Loading product" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-2xl">
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error ?? "Product not found"}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Text variant="h3">Edit product</Text>
        <Text variant="small" className="mt-1">
          Update {product.name}. Leave the photo empty to keep the current image.
        </Text>
      </div>

      <ProductForm
        initial={product}
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => router.push("/dashboard/products")}
      />
    </div>
  );
}
