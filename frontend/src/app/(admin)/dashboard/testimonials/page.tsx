"use client";

import { type ChangeEvent, FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Spinner } from "@/components/atoms/Spinner";
import { Icon } from "@/components/atoms/Icon";
import { Badge } from "@/components/atoms/Badge";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { EmptyState } from "@/components/fragments/EmptyState";
import { ConfirmDialog } from "@/components/fragments/ConfirmDialog";
import { FormField, FormTextareaField } from "@/components/molecules/FormField";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { TestimonialPayload, testimonialsApi } from "@/features/testimonials/services/testimonialsApi";
import { Testimonial } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";
import { IMAGE_ACCEPT_ATTRIBUTE, validateImageFile } from "@/lib/imageUpload";
import { getMediaUrl } from "@/lib/utils";

const emptyForm: TestimonialPayload = {
  name: "",
  event: "",
  rating: "5",
  message: "",
  isPublished: true,
  sortOrder: "0",
};

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [form, setForm] = useState<TestimonialPayload>(emptyForm);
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
      setItems(await testimonialsApi.adminList());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal memuat testimoni");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function update<K extends keyof TestimonialPayload>(key: K, value: TestimonialPayload[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) {
      update("photo", undefined);
      return;
    }

    const validationError = validateImageFile(selected);
    if (validationError) {
      setError(validationError);
      update("photo", undefined);
      event.target.value = "";
      return;
    }

    setError(null);
    update("photo", selected);
  }

  function reset() {
    setForm(emptyForm);
    setEditingId(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function startEdit(item: Testimonial) {
    setEditingId(item.id);
    setForm({
      name: item.name,
      event: item.event ?? "",
      rating: String(item.rating),
      message: item.message,
      isPublished: item.isPublished,
      sortOrder: String(item.sortOrder),
    });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      setError("Nama dan testimoni wajib diisi.");
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      if (editingId) {
        await testimonialsApi.update(editingId, form);
        setNotice("Testimoni diperbarui.");
      } else {
        await testimonialsApi.create(form);
        setNotice("Testimoni ditambahkan.");
      }
      reset();
      await load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan testimoni");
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
      await testimonialsApi.remove(deleteId);
      setDeleteId(null);
      await load();
      setNotice("Testimoni berhasil dihapus.");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menghapus testimoni");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Testimoni"
        description="Kelola testimoni pelanggan beserta foto pembeli untuk ditampilkan di beranda."
        help="Gunakan testimoni asli dan sudah diizinkan pemiliknya. Rating bintang memengaruhi tampilan kartu di beranda."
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
          <Text variant="h4">{editingId ? "Edit testimoni" : "Tambah testimoni"}</Text>
          {editingId && (
            <Button type="button" size="sm" variant="ghost" onClick={reset}>
              Batal edit
            </Button>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Nama pelanggan"
            name="name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
            placeholder="Ibu Rina"
            hint="Nama yang tampil di kartu testimoni"
          />
          <FormField
            label="Acara / keterangan"
            name="event"
            value={form.event}
            onChange={(e) => update("event", e.target.value)}
            placeholder="Arisan keluarga"
            hint="Contoh: Arisan keluarga, Syukuran"
          />
          <div className="space-y-1.5">
            <label
              htmlFor="rating"
              className="block font-label text-label-sm uppercase text-ink-variant"
            >
              Rating
            </label>
            <select
              id="rating"
              value={form.rating}
              onChange={(e) => update("rating", e.target.value)}
              className="h-10 w-full rounded-sm border border-outline-variant bg-white px-3 font-body text-body-md text-ink focus:border-brand-600 focus:outline-none focus:ring-0"
            >
              {[5, 4, 3, 2, 1].map((value) => (
                <option key={value} value={value}>
                  {value} bintang
                </option>
              ))}
            </select>
            <p className="font-body text-body-sm text-ink-variant">
              Pilih sesuai penilaian pelanggan.
            </p>
          </div>
          <FormField
            label="Urutan"
            name="sortOrder"
            type="number"
            value={form.sortOrder}
            onChange={(e) => update("sortOrder", e.target.value)}
            hint="Kecil tampil lebih dulu"
          />
        </div>
        <FormTextareaField
          label="Isi testimoni"
          name="message"
          rows={4}
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          required
          placeholder="Tuliskan testimoni pelanggan..."
          hint="Gunakan kutipan asli pelanggan. Panjang ideal 2“3 kalimat."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="testimonial-photo"
              className="block font-label text-label-sm uppercase text-ink-variant"
            >
              Foto pembeli (opsional)
            </label>
            <input
              ref={fileRef}
              id="testimonial-photo"
              type="file"
              accept={IMAGE_ACCEPT_ATTRIBUTE}
              onChange={handleImageChange}
              className="block w-full font-body text-body-sm text-ink-variant file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:font-label file:text-label-sm file:uppercase file:text-brand-600 hover:file:bg-mint"
            />
            <p className="font-body text-body-sm text-ink-variant">
              Opsional. Foto akan tampil bulat di kartu testimoni.
            </p>
          </div>
          <label className="flex items-center gap-2 self-end pb-2 font-body text-body-md text-ink">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => update("isPublished", e.target.checked)}
              className="h-4 w-4 rounded border-outline-variant text-brand-600 focus:ring-brand-500"
            />
            Tampilkan di website
          </label>
        </div>
        <Button type="submit" loading={saving}>
          {editingId ? "Simpan perubahan" : "Tambah testimoni"}
        </Button>
      </form>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Memuat testimoni" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Belum ada testimoni"
          description="Tambahkan testimoni pertama melalui formulir di atas."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const photoUrl = getMediaUrl(item.photoUrl);
            return (
              <div key={item.id} className="card-3d-stone flex flex-col rounded-xl bg-warmstone p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-brand-700">
                    {photoUrl ? (
                      <ResponsiveImage
                        src={photoUrl}
                        mediaPath={item.photoUrl}
                        sizes="48px"
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-headline text-headline-md">
                        {item.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </span>
                  <div>
                    <p className="font-headline text-title-md text-ink">{item.name}</p>
                    {item.event && (
                      <p className="font-body text-body-sm text-ink-variant">{item.event}</p>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-gold" aria-label={`${item.rating} dari 5`}>
                    {"★".repeat(item.rating)}
                    {"☆".repeat(Math.max(0, 5 - item.rating))}
                  </span>
                  <Badge tone={item.isPublished ? "success" : "neutral"}>
                    {item.isPublished ? "Tampil" : "Disembunyikan"}
                  </Badge>
                </div>
                <p className="mt-2 flex-1 font-body text-body-sm text-ink-variant">
                  &ldquo;{item.message}&rdquo;
                </p>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => startEdit(item)}>
                    <Icon name="edit" size={14} />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setDeleteId(item.id)}
                    aria-label={`Hapus testimoni ${item.name}`}
                  >
                    <Icon name="trash" size={14} />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Hapus testimoni?"
        message="Testimoni ini akan dihapus permanen. Tindakan tidak dapat dibatalkan."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

