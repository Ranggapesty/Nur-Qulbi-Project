"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { Icon } from "@/components/atoms/Icon";
import { Text } from "@/components/atoms/Text";
import { Spinner } from "@/components/atoms/Spinner";
import { ConfirmDialog } from "@/components/fragments/ConfirmDialog";
import { EmptyState } from "@/components/fragments/EmptyState";
import { useProducts } from "@/features/products/hooks/useProducts";
import { productsApi } from "@/features/products/services/productsApi";
import { formatRupiah } from "@/lib/utils";

export default function AdminProductsPage() {
  const { products, loading, error, refetch } = useProducts();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  function askDelete(id: string) {
    setDeletingId(id);
    setConfirmOpen(true);
  }

  async function handleDelete() {
    if (!deletingId) return;
    setBusy(true);
    try {
      await productsApi.remove(deletingId);
      await refetch();
      setConfirmOpen(false);
      setDeletingId(null);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete product");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Text variant="h3">Products</Text>
          <Text variant="small" className="mt-1">
            Create, edit, and remove catalog items.
          </Text>
        </div>
        <Link href="/dashboard/products/new">
          <Button>
            <Icon name="plus" size={16} />
            New product
          </Button>
        </Link>
      </div>

      {loading && (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Loading products" />
        </div>
      )}

      {!loading && error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {!loading && !error && products.length === 0 && (
        <EmptyState
          title="No products yet"
          description="Create your first product to show it on the website."
          action={
            <Link href="/dashboard/products/new">
              <Button>
                <Icon name="plus" size={16} />
                New product
              </Button>
            </Link>
          }
        />
      )}

      {!loading && products.length > 0 && (
        <div className="card-3d-stone overflow-hidden rounded-xl bg-warmstone">
          <table className="min-w-full divide-y divide-outline-variant/40 text-sm">
            <thead className="bg-white/60">
              <tr>
                <th className="px-4 py-3 text-left font-label text-label-sm uppercase tracking-widest text-ink-variant">Product</th>
                <th className="px-4 py-3 text-left font-label text-label-sm uppercase tracking-widest text-ink-variant">Category</th>
                <th className="px-4 py-3 text-left font-label text-label-sm uppercase tracking-widest text-ink-variant">Price</th>
                <th className="px-4 py-3 text-left font-label text-label-sm uppercase tracking-widest text-ink-variant">Status</th>
                <th className="px-4 py-3 text-right font-label text-label-sm uppercase tracking-widest text-ink-variant">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-white/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{product.name}</p>
                    <p className="font-mono text-mono-sm text-ink-variant">/{product.slug}</p>
                  </td>
                  <td className="px-4 py-3 capitalize text-ink-variant">
                    {product.category?.replace("-", " ") ?? "—"}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm tabular-nums text-ink">
                    {formatRupiah(product.price)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={product.isPublished ? "success" : "neutral"}>
                      {product.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/dashboard/products/${product.id}/edit`}>
                        <Button size="sm" variant="outline">
                          <Icon name="edit" size={14} />
                          Edit
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => askDelete(product.id)}
                      >
                        <Icon name="trash" size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete product?"
        message="This action cannot be undone. The product will be removed from the website."
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
