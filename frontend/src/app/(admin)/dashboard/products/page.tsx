"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { Icon } from "@/components/atoms/Icon";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Spinner } from "@/components/atoms/Spinner";
import { ConfirmDialog } from "@/components/fragments/ConfirmDialog";
import { EmptyState } from "@/components/fragments/EmptyState";
import { Modal } from "@/components/fragments/Modal";
import { ProductForm, ProductFormData } from "@/components/organisms/ProductForm";
import { useProducts } from "@/features/products/hooks/useProducts";
import { productsApi } from "@/features/products/services/productsApi";
import { formatRupiah, getMediaUrl } from "@/lib/utils";
import { ApiRequestError } from "@/services/apiClient";
import { Product } from "@/types/database";

export default function AdminProductsPage() {
  const { products, loading, error, refetch } = useProducts({ admin: true });
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createSaving, setCreateSaving] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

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
      if (editingProduct?.id === deletingId) setEditingProduct(null);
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

  async function handleCreateSubmit(data: ProductFormData) {
    setCreateSaving(true);
    setCreateError(null);
    setNotice(null);
    try {
      await productsApi.create(data);
      setCreateOpen(false);
      await refetch();
      setNotice("Produk ditambahkan.");
    } catch (err) {
      setCreateError(err instanceof ApiRequestError ? err.message : "Gagal menambahkan produk");
    } finally {
      setCreateSaving(false);
    }
  }

  async function handleEditSubmit(data: ProductFormData) {
    if (!editingProduct) return;
    setEditSaving(true);
    setEditError(null);
    setNotice(null);
    try {
      await productsApi.update(editingProduct.id, data);
      setEditingProduct(null);
      await refetch();
      setNotice("Produk diperbarui.");
    } catch (err) {
      setEditError(err instanceof ApiRequestError ? err.message : "Gagal memperbarui produk");
    } finally {
      setEditSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Produk"
        description="Kelola katalog yang tampil di website publik."
        help="Produk berstatus Draft tetap tersimpan tetapi tidak terlihat pengunjung. Gunakan tombol Edit untuk mengubah detail dan foto."
        actions={
          <Button onClick={() => { setCreateError(null); setCreateOpen(true); }}>
            <Icon name="plus" size={16} />
            Tambah produk
          </Button>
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
            <Button onClick={() => { setCreateError(null); setCreateOpen(true); }}>
              <Icon name="plus" size={16} />Tambah produk
            </Button>
          }
        />
      )}

      {!loading && products.length > 0 && (
        <div className="surface-card overflow-x-auto">
          <table className="w-full min-w-[760px] divide-y divide-outline-variant/40 text-body-sm">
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
              {products.map((product) => {
                const imageUrl = getMediaUrl(product.imageUrl);
                return (
                  <tr key={product.id} className="hover:bg-white/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-hairline bg-mint">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={product.name}
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-brand-400">
                              <Icon name="image" size={18} />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-ink">{product.name}</p>
                          <p className="truncate font-mono text-mono-sm text-ink-variant">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-ink-variant">
                      {product.category === "catering" ? "Catering" : product.category === "snack" ? "Snack" : (product.category?.replace("-", " ") ?? "—")}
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
                        <Button size="sm" variant="outline" onClick={() => { setEditError(null); setEditingProduct(product); }}>
                          <Icon name="edit" size={14} />
                          Edit
                        </Button>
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
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={createOpen}
        title="Tambah produk"
        onClose={() => { if (!createSaving) { setCreateOpen(false); setCreateError(null); } }}
        maxWidthClass="max-w-3xl"
      >
        {createError && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">
            {createError}
          </p>
        )}
        <ProductForm
          key={createOpen ? "create-open" : "create-closed"}
          submitting={createSaving}
          onSubmit={handleCreateSubmit}
          onCancel={() => { if (!createSaving) { setCreateOpen(false); setCreateError(null); } }}
        />
      </Modal>

      <Modal
        open={!!editingProduct}
        title={editingProduct ? `Edit Produk: ${editingProduct.name}` : "Edit Produk"}
        onClose={() => { if (!editSaving) { setEditingProduct(null); setEditError(null); } }}
        maxWidthClass="max-w-3xl"
      >
        {editError && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">
            {editError}
          </p>
        )}
        {editingProduct && (
          <ProductForm
            key={editingProduct.id}
            initial={editingProduct}
            submitting={editSaving}
            onSubmit={handleEditSubmit}
            onCancel={() => { if (!editSaving) { setEditingProduct(null); setEditError(null); } }}
          />
        )}
      </Modal>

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
