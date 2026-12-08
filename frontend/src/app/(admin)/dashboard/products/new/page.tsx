"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ProductForm, ProductFormData } from "@/components/organisms/ProductForm";
import { Text } from "@/components/atoms/Text";
import { productsApi } from "@/features/products/services/productsApi";
import { ApiRequestError } from "@/services/apiClient";

export default function NewProductPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(data: ProductFormData) {
    setSubmitting(true);
    setError(null);
    try {
      await productsApi.create(data);
      router.push("/dashboard/products");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Failed to create product");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Text variant="h3">New product</Text>
        <Text variant="small" className="mt-1">
          Fill in the details below. Only the name is required.
        </Text>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <ProductForm
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => router.push("/dashboard/products")}
      />
    </div>
  );
}
