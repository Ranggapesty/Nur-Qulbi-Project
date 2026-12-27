"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ProductForm, ProductFormData } from "@/components/organisms/ProductForm";
import { StatusAlert } from "@/components/molecules/StatusAlert";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Spinner } from "@/components/atoms/Spinner";
import { productsApi } from "@/features/products/services/productsApi";
import { Product } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";

interface Props {
  params: { id: string };
}

export default function EditProductPage({ params }: Props) {
  const { id } = params;
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    productsApi
      .adminList()
      .then((list) => {
        if (cancelled) return;
        const found = list.find((p) => p.id === id);
        if (found) setProduct(found);
        else setError("Produk tidak ditemukan");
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
      setError(err instanceof ApiRequestError ? err.message : "Gagal memperbarui produk");
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" label="Memuat produk" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-2xl">
        <StatusAlert tone="error">{error ?? "Produk tidak ditemukan"}</StatusAlert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <AdminPageHeader title="Edit Produk" description={`Perbarui detail ${product.name}.`} help="Biarkan foto kosong untuk mempertahankan gambar saat ini. Perubahan langsung tampil setelah disimpan." />

      <ProductForm
        initial={product}
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => router.push("/dashboard/products")}
      />
    </div>
  );
}


