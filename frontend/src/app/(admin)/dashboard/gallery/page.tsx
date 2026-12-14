"use client";

import { type ChangeEvent, FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Spinner } from "@/components/atoms/Spinner";
import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { EmptyState } from "@/components/fragments/EmptyState";
import { ConfirmDialog } from "@/components/fragments/ConfirmDialog";
import { FormField } from "@/components/molecules/FormField";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { GalleryPayload, galleryApi } from "@/features/content/services/contentApi";
import { GalleryItem } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";
import { IMAGE_ACCEPT_ATTRIBUTE, validateImageFile } from "@/lib/imageUpload";
import { getMediaUrl } from "@/lib/utils";

const emptyForm: GalleryPayload = { caption: "", sortOrder: "0" };

export default function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [form, setForm] = useState<GalleryPayload>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await galleryApi.list());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal memuat galeri");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function update<K extends keyof GalleryPayload>(key: K, value: GalleryPayload[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) {
      update("image", undefined);
      return;
    }

    const validationError = validateImageFile(selected);
    if (validationError) {
      setError(validationError);
      update("image", undefined);
      event.target.value = "";
      return;
    }

    setError(null);
    update("image", selected);
  }

  function reset() {
    setForm(emptyForm);
    setEditingId(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function startEdit(item: GalleryItem) {
    setEditingId(item.id);
    setForm({
      caption: item.caption ?? "",
      sortOrder: String(item.sortOrder),
    });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const image = form.image;
    if (!editingId && !image) {
      setError("Foto galeri wajib diunggah.");
      return;
    }

    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      if (editingId) {
        await galleryApi.update(editingId, form);
        setNotice("Foto galeri diperbarui.");
      } else if (image) {
        await galleryApi.create({ ...form, image });
        setNotice("Foto galeri ditambahkan.");
      }
      reset();
      await load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan foto galeri");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      await galleryApi.remove(deleteId);
      setDeleteId(null);
      if (deleteId === editingId) reset();
      await load();
      setNotice("Foto galeri berhasil dihapus.");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menghapus foto galeri");
    } finally {
      setDeleting(false);
    }
  }

  const editingItem = editingId ? items.find((item) => item.id === editingId) : null;
  const editingImageUrl = getMediaUrl(editingItem?.imageUrl);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Galeri"
        description="Kelola foto suasana, hidangan, dan dokumentasi acara yang tampil di halaman galeri."
        help="Gunakan foto asli beresolusi tinggi. File JPG, PNG, atau WebP maksimal 5 MB akan dioptimalkan otomatis."
      />

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-lg bg-emerald-50 px-4 py-3 text-body-sm text-emerald-700">{notice}</p>
      )}

      <form onSubmit={handleSubmit} className="surface-card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <Text variant="h4">{editingId ? "Edit foto galeri" : "Tambah foto galeri"}</Text>
          {editingId && (
            <Button type="button" size="sm" variant="ghost" onClick={reset}>
              Batal edit
            </Button>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Keterangan foto"
            name="caption"
            value={form.caption ?? ""}
            onChange={(e) => update("caption", e.target.value)}
            placeholder="Hidangan untuk acara keluarga"
            hint="Opsional, tampil sebagai keterangan di lightbox"
          />
          <FormField
            label="Urutan"
            name="sortOrder"
            type="number"
            value={form.sortOrder ?? "0"}
            onChange={(e) => update("sortOrder", e.target.value)}
            hint="Kecil tampil lebih dulu"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="gallery-image"
            className="block font-label text-label-sm uppercase text-ink-variant"
          >
            Foto galeri {editingId ? "(opsional)" : "*"}
          </label>
          <input
            ref={fileRef}
            id="gallery-image"
            type="file"
            accept={IMAGE_ACCEPT_ATTRIBUTE}
            onChange={handleImageChange}
            className="block w-full font-body text-body-sm text-ink-variant file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:font-label file:text-label-sm file:uppercase file:text-brand-600 hover:file:bg-mint"
          />
          <p className="font-body text-body-sm text-ink-variant">
            {editingId
              ? "Biarkan kosong untuk mempertahankan foto saat ini."
              : "JPG, PNG, atau WebP maksimal 5 MB."}
          </p>
        </div>
        {editingId && editingImageUrl && (
          <div className="flex items-center gap-3 rounded-xl bg-canvas p-3">
            <ResponsiveImage
              src={editingImageUrl}
              mediaPath={editingItem?.imageUrl}
              sizes="80px"
              alt={editingItem?.caption ?? "Foto galeri saat ini"}
              className="h-20 w-20 rounded-lg object-cover"
            />
            <p className="font-body text-body-sm text-ink-variant">
              Foto saat ini. Unggah file baru untuk menggantinya.
            </p>
          </div>
        )}
        <Button type="submit" loading={saving}>
          {editingId ? "Simpan perubahan" : "Tambah foto"}
        </Button>
      </form>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Memuat galeri" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Belum ada foto galeri"
          description="Unggah foto pertama melalui formulir di atas."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const imageUrl = getMediaUrl(item.imageUrl);
            return (
              <div key={item.id} className="surface-card overflow-hidden">
                <div className="aspect-[4/3] bg-canvas">
                  {imageUrl ? (
                    <ResponsiveImage
                      src={imageUrl}
                      mediaPath={item.imageUrl}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      alt={item.caption ?? "Foto galeri"}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-ink-variant">
                      <Icon name="image" size={28} />
                    </div>
                  )}
                </div>
                <div className="space-y-2 p-4">
                  <p className="font-headline text-title-md text-ink">
                    {item.caption || "Tanpa keterangan"}
                  </p>
                  <p className="font-body text-body-sm text-ink-variant">
                    Urutan {item.sortOrder}
                  </p>
                  <div className="flex gap-2 pt-1">
                    <Button size="sm" variant="outline" onClick={() => startEdit(item)}>
                      <Icon name="edit" size={14} />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleteId(item.id)}
                      aria-label={`Hapus foto ${item.caption ?? item.id}`}
                    >
                      <Icon name="trash" size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Hapus foto galeri?"
        message="Foto ini akan dihapus dari halaman galeri. Tindakan tidak dapat dibatalkan."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
