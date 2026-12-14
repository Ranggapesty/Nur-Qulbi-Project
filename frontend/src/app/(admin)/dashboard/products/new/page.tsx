"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ProductForm, ProductFormData } from "@/components/organisms/ProductForm";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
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
      setError(err instanceof ApiRequestError ? err.message : "Gagal membuat produk");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <AdminPageHeader title="Produk Baru" description="Tambahkan menu atau paket baru ke katalog." help="Hanya nama yang wajib. Lengkapi harga, kategori, dan foto agar produk mudah dipesan. Simpan sebagai Draft jika belum siap tayang." />

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">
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


