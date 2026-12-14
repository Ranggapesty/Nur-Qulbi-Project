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
import { Modal } from "@/components/fragments/Modal";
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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TestimonialPayload>(emptyForm);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const editFileRef = useRef<HTMLInputElement>(null);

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
  function updateEdit<K extends keyof TestimonialPayload>(key: K, value: TestimonialPayload[K]) {
    setEditForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) { update("photo", undefined); return; }
    const validationError = validateImageFile(selected);
    if (validationError) { setCreateError(validationError); update("photo", undefined); event.target.value = ""; return; }
    setCreateError(null);
    update("photo", selected);
  }
  function handleEditImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) { updateEdit("photo", undefined); return; }
    const validationError = validateImageFile(selected);
    if (validationError) { setEditError(validationError); updateEdit("photo", undefined); event.target.value = ""; return; }
    setEditError(null);
    updateEdit("photo", selected);
  }

  function reset() {
    setForm(emptyForm);
    setCreateError(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function openCreate() {
    reset();
    setCreateOpen(true);
  }

  function closeCreate() {
    if (saving) return;
    setCreateOpen(false);
    reset();
  }

  function startEdit(item: Testimonial) {
    setEditId(item.id);
    setEditForm({
      name: item.name,
      event: item.event ?? "",
      rating: String(item.rating),
      message: item.message,
      isPublished: item.isPublished,
      sortOrder: String(item.sortOrder),
    });
    setEditError(null);
    if (editFileRef.current) editFileRef.current.value = "";
  }

  function closeEdit() {
    if (editSaving) return;
    setEditId(null);
    setEditForm(emptyForm);
    setEditError(null);
    if (editFileRef.current) editFileRef.current.value = "";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) { setCreateError("Nama dan testimoni wajib diisi."); return; }
    setSaving(true);
    setCreateError(null);
    setNotice(null);
    try {
      await testimonialsApi.create(form);
      setNotice("Testimoni ditambahkan.");
      setCreateOpen(false);
      reset();
      await load();
    } catch (err) {
      setCreateError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan testimoni");
    } finally {
      setSaving(false);
    }
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editId) return;
    if (!editForm.name.trim() || !editForm.message.trim()) { setEditError("Nama dan testimoni wajib diisi."); return; }
    setEditSaving(true);
    setEditError(null);
    setNotice(null);
    try {
      await testimonialsApi.update(editId, editForm);
      setNotice("Testimoni diperbarui.");
      closeEdit();
      await load();
    } catch (err) {
      setEditError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan testimoni");
    } finally {
      setEditSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      await testimonialsApi.remove(deleteId);
      if (deleteId === editId) { setEditId(null); setEditForm(emptyForm); }
      setDeleteId(null);
      await load();
      setNotice("Testimoni berhasil dihapus.");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menghapus testimoni");
    } finally {
      setDeleting(false);
    }
  }

  const editingItem = editId ? items.find((item) => item.id === editId) : null;
  const editingPhotoUrl = getMediaUrl(editingItem?.photoUrl);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Testimoni"
        description="Kelola testimoni pelanggan beserta foto pembeli untuk ditampilkan di beranda."
        help="Gunakan testimoni asli dan sudah diizinkan pemiliknya. Rating bintang memengaruhi tampilan kartu di beranda."
      />

      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">{error}</p>}
      {notice && <p className="rounded-lg bg-emerald-50 px-4 py-3 text-body-sm text-emerald-700">{notice}</p>}

      <div>
        <Button onClick={openCreate}>
          <Icon name="plus" size={16} />
          Tambah testimoni
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" label="Memuat testimoni" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="Belum ada testimoni" description="Tambahkan testimoni pertama melalui formulir di atas." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const photoUrl = getMediaUrl(item.photoUrl);
            return (
              <div key={item.id} className="card-3d-stone flex flex-col rounded-xl bg-warmstone p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-white text-brand-700">
                    {photoUrl ? (
                      <ResponsiveImage src={photoUrl} mediaPath={item.photoUrl} sizes="48px" alt={item.name} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <span className="font-headline text-headline-md">{item.name.charAt(0).toUpperCase()}</span>
                    )}
                  </span>
                  <div>
                    <p className="font-headline text-title-md text-ink">{item.name}</p>
                    {item.event && <p className="font-body text-body-sm text-ink-variant">{item.event}</p>}
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-gold" aria-label={`${item.rating} dari 5`}>{"★".repeat(item.rating)}{"☆".repeat(Math.max(0, 5 - item.rating))}</span>
                  <Badge tone={item.isPublished ? "success" : "neutral"}>{item.isPublished ? "Tampil" : "Disembunyikan"}</Badge>
                </div>
                <p className="mt-2 flex-1 font-body text-body-sm text-ink-variant">&ldquo;{item.message}&rdquo;</p>
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => startEdit(item)}><Icon name="edit" size={14} />Edit</Button>
                  <Button size="sm" variant="danger" onClick={() => setDeleteId(item.id)} aria-label={`Hapus testimoni ${item.name}`}><Icon name="trash" size={14} /></Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={createOpen} title="Tambah testimoni" onClose={closeCreate}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {createError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">{createError}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Nama pelanggan" name="name" value={form.name} onChange={(e) => update("name", e.target.value)} required placeholder="Ibu Rina" hint="Nama yang tampil di kartu testimoni" />
            <FormField label="Acara / keterangan" name="event" value={form.event} onChange={(e) => update("event", e.target.value)} placeholder="Arisan keluarga" hint="Contoh: Arisan keluarga, Syukuran" />
            <div className="space-y-1.5">
              <label htmlFor="rating" className="block font-label text-label-sm uppercase text-ink-variant">Rating</label>
              <select id="rating" value={form.rating} onChange={(e) => update("rating", e.target.value)} className="h-10 w-full rounded-sm border border-outline-variant bg-white px-3 font-body text-body-md text-ink focus:border-brand-600 focus:outline-none focus:ring-0">
                {[5, 4, 3, 2, 1].map((value) => (<option key={value} value={value}>{value} bintang</option>))}
              </select>
              <p className="font-body text-body-sm text-ink-variant">Pilih sesuai penilaian pelanggan.</p>
            </div>
            <FormField label="Urutan" name="sortOrder" type="number" value={form.sortOrder} onChange={(e) => update("sortOrder", e.target.value)} hint="Kecil tampil lebih dulu" />
          </div>
          <FormTextareaField label="Isi testimoni" name="message" rows={4} value={form.message} onChange={(e) => update("message", e.target.value)} required placeholder="Tuliskan testimoni pelanggan..." hint="Gunakan kutipan asli pelanggan. Panjang ideal 2–3 kalimat." />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="testimonial-photo" className="block font-label text-label-sm uppercase text-ink-variant">Foto pendukung testimoni (opsional)</label>
              <div className="rounded-xl border-2 border-dashed border-brand-300 bg-brand-50/70 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                    <Icon name="image" size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-body-sm font-medium text-ink">Pilih foto bukti/pendukung (opsional)</p>
                    <p className="mb-2 font-body text-body-sm text-ink-variant">Contoh: screenshot chat pelanggan atau foto acara. Foto tampil sebagai bukti pendukung testimoni di website.</p>
                    <input ref={fileRef} id="testimonial-photo" type="file" accept={IMAGE_ACCEPT_ATTRIBUTE} onChange={handleImageChange} className="block w-full cursor-pointer font-body text-body-sm text-ink-variant file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:font-label file:text-label-sm file:uppercase file:text-white hover:file:bg-brand-700" />
                  </div>
                </div>
              </div>
            </div>
            <label className="flex items-center gap-2 self-end pb-2 font-body text-body-md text-ink">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => update("isPublished", e.target.checked)} className="h-4 w-4 rounded border-outline-variant text-brand-600 focus:ring-brand-500" />
              Tampilkan di website
            </label>
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={saving}>Simpan</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!editId} title="Edit testimoni" onClose={closeEdit}>
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {editError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">{editError}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Nama pelanggan" name="edit-name" value={editForm.name} onChange={(e) => updateEdit("name", e.target.value)} required placeholder="Ibu Rina" hint="Nama yang tampil di kartu testimoni" />
            <FormField label="Acara / keterangan" name="edit-event" value={editForm.event} onChange={(e) => updateEdit("event", e.target.value)} placeholder="Arisan keluarga" hint="Contoh: Arisan keluarga, Syukuran" />
            <div className="space-y-1.5">
              <label htmlFor="edit-rating" className="block font-label text-label-sm uppercase text-ink-variant">Rating</label>
              <select id="edit-rating" value={editForm.rating} onChange={(e) => updateEdit("rating", e.target.value)} className="h-10 w-full rounded-sm border border-outline-variant bg-white px-3 font-body text-body-md text-ink focus:border-brand-600 focus:outline-none focus:ring-0">
                {[5, 4, 3, 2, 1].map((value) => (<option key={value} value={value}>{value} bintang</option>))}
              </select>
              <p className="font-body text-body-sm text-ink-variant">Pilih sesuai penilaian pelanggan.</p>
            </div>
            <FormField label="Urutan" name="edit-sortOrder" type="number" value={editForm.sortOrder} onChange={(e) => updateEdit("sortOrder", e.target.value)} hint="Kecil tampil lebih dulu" />
          </div>
          <FormTextareaField label="Isi testimoni" name="edit-message" rows={4} value={editForm.message} onChange={(e) => updateEdit("message", e.target.value)} required placeholder="Tuliskan testimoni pelanggan..." hint="Gunakan kutipan asli pelanggan. Panjang ideal 2–3 kalimat." />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="edit-testimonial-photo" className="block font-label text-label-sm uppercase text-ink-variant">Foto pendukung testimoni (opsional)</label>
              <div className="rounded-xl border-2 border-dashed border-brand-300 bg-brand-50/70 p-4">
                <div className="flex flex-col gap-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                    <Icon name="image" size={22} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-body-sm font-medium text-ink">Pilih foto bukti/pendukung (opsional)</p>
                    <p className="mb-2 font-body text-body-sm text-ink-variant">Contoh: screenshot chat/foto acara. Biarkan kosong untuk mempertahankan foto saat ini.</p>
                    <input ref={editFileRef} id="edit-testimonial-photo" type="file" accept={IMAGE_ACCEPT_ATTRIBUTE} onChange={handleEditImageChange} className="block w-full cursor-pointer font-body text-body-sm text-ink-variant file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:font-label file:text-label-sm file:uppercase file:text-white hover:file:bg-brand-700" />
                  </div>
                </div>
                {editingPhotoUrl && (
                  <div className="mt-3 flex items-center gap-3 rounded-lg bg-white/80 p-3">
                    <ResponsiveImage src={editingPhotoUrl} mediaPath={editingItem?.photoUrl} sizes="48px" alt={editingItem?.name ?? "Foto saat ini"} className="h-12 w-12 rounded-full object-cover" />
                    <p className="font-body text-body-sm text-ink-variant">Foto saat ini.</p>
                  </div>
                )}
              </div>
            </div>
            <label className="flex items-center gap-2 self-end pb-2 font-body text-body-md text-ink">
              <input type="checkbox" checked={editForm.isPublished} onChange={(e) => updateEdit("isPublished", e.target.checked)} className="h-4 w-4 rounded border-outline-variant text-brand-600 focus:ring-brand-500" />
              Tampilkan di website
            </label>
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={editSaving}>Simpan perubahan</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} title="Hapus testimoni?" message="Testimoni ini akan dihapus permanen. Tindakan tidak dapat dibatalkan." loading={deleting} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
