"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { Icon } from "@/components/atoms/Icon";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Spinner } from "@/components/atoms/Spinner";
import { ConfirmDialog } from "@/components/fragments/ConfirmDialog";
import { EmptyState } from "@/components/fragments/EmptyState";
import { useProducts } from "@/features/products/hooks/useProducts";
import { productsApi } from "@/features/products/services/productsApi";
import { formatRupiah } from "@/lib/utils";

export default function AdminProductsPage() {
  const { products, loading, error, refetch } = useProducts({ admin: true });
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function askDelete(id: string) {
    setDeletingId(id);
    setActionError(null);
    setNotice(null);
    setConfirmOpen(true);
  }

  async function handleDelete() {
    if (!deletingId) return;
    setBusy(true);
    setActionError(null);
    setNotice(null);
    try {
      await productsApi.remove(deletingId);
      await refetch();
      setConfirmOpen(false);
      setDeletingId(null);
      setNotice("Produk berhasil dihapus.");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Gagal menghapus produk");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Produk"
        description="Kelola katalog yang tampil di website publik."
        help="Produk berstatus Draft tetap tersimpan tetapi tidak terlihat pengunjung. Gunakan tombol Edit untuk mengubah detail dan foto."
        actions={
          <Link href="/dashboard/products/new">
            <Button>
              <Icon name="plus" size={16} />
              Tambah produk
            </Button>
          </Link>
        }
      />

      {actionError && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">
          {actionError}
        </p>
      )}
      {notice && (
        <p className="rounded-lg bg-emerald-50 px-4 py-3 text-body-sm text-emerald-700">{notice}</p>
      )}

      {loading && (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Memuat produk" />
        </div>
      )}

      {!loading && error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">{error}</p>
      )}

      {!loading && !error && products.length === 0 && (
        <EmptyState
          title="Belum ada produk"
          description="Tambahkan produk pertama agar tampil di website."
          action={
            <Link href="/dashboard/products/new">
              <Button>
                <Icon name="plus" size={16} />Tambah produk</Button>
            </Link>
          }
        />
      )}

      {!loading && products.length > 0 && (
        <div className="surface-card overflow-x-auto">
          <table className="min-w-[720px] divide-y divide-outline-variant/40 text-body-sm">
            <thead className="bg-white/60">
              <tr>
                <th className="px-4 py-3 text-left font-label text-label-sm uppercase text-ink-variant">Produk</th>
                <th className="px-4 py-3 text-left font-label text-label-sm uppercase text-ink-variant">Kategori</th>
                <th className="px-4 py-3 text-left font-label text-label-sm uppercase text-ink-variant">Harga</th>
                <th className="px-4 py-3 text-left font-label text-label-sm uppercase text-ink-variant">Status</th>
                <th className="px-4 py-3 text-right font-label text-label-sm uppercase text-ink-variant">Aksi</th>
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
                      {product.isPublished ? "Tayang" : "Draf"}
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
                        aria-label={`Hapus produk ${product.name}`}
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
        title="Hapus produk?"
        message="Tindakan ini tidak bisa dibatalkan. Produk akan dihapus dari website."
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => {
          if (busy) return;
          setConfirmOpen(false);
          setDeletingId(null);
        }}
      />
    </div>
  );
}


