"use client";

import { type ChangeEvent, FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Spinner } from "@/components/atoms/Spinner";
import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { EmptyState } from "@/components/fragments/EmptyState";
import { ConfirmDialog } from "@/components/fragments/ConfirmDialog";
import { Modal } from "@/components/fragments/Modal";
import { FormField } from "@/components/molecules/FormField";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CertificatePayload, certificatesApi } from "@/features/certificates/services/certificatesApi";
import { Certificate } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";
import { IMAGE_ACCEPT_ATTRIBUTE, validateImageFile } from "@/lib/imageUpload";
import { getMediaUrl } from "@/lib/utils";

const emptyForm: CertificatePayload = { title: "", issuer: "", issuedYear: "", sortOrder: "0" };

export default function AdminCertificatesPage() {
  const [items, setItems] = useState<Certificate[]>([]);
  const [form, setForm] = useState<CertificatePayload>(emptyForm);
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
  const [editForm, setEditForm] = useState<CertificatePayload>(emptyForm);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const editFileRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await certificatesApi.list());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal memuat sertifikat");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function update<K extends keyof CertificatePayload>(key: K, value: CertificatePayload[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }
  function updateEdit<K extends keyof CertificatePayload>(key: K, value: CertificatePayload[K]) {
    setEditForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) { update("image", undefined); return; }
    const validationError = validateImageFile(selected);
    if (validationError) { setCreateError(validationError); update("image", undefined); event.target.value = ""; return; }
    setCreateError(null);
    update("image", selected);
  }
  function handleEditImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) { updateEdit("image", undefined); return; }
    const validationError = validateImageFile(selected);
    if (validationError) { setEditError(validationError); updateEdit("image", undefined); event.target.value = ""; return; }
    setEditError(null);
    updateEdit("image", selected);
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

  function startEdit(item: Certificate) {
    setEditId(item.id);
    setEditForm({
      title: item.title,
      issuer: item.issuer ?? "",
      issuedYear: item.issuedYear != null ? String(item.issuedYear) : "",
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
    if (!form.title.trim()) { setCreateError("Judul sertifikat wajib diisi."); return; }
    if (!form.image) { setCreateError("Foto sertifikat wajib diunggah."); return; }
    setSaving(true);
    setCreateError(null);
    setNotice(null);
    try {
      await certificatesApi.create(form);
      setNotice("Sertifikat ditambahkan.");
      setCreateOpen(false);
      reset();
      await load();
    } catch (err) {
      setCreateError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan sertifikat");
    } finally {
      setSaving(false);
    }
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editId) return;
    if (!editForm.title.trim()) { setEditError("Judul sertifikat wajib diisi."); return; }
    setEditSaving(true);
    setEditError(null);
    setNotice(null);
    try {
      await certificatesApi.update(editId, editForm);
      setNotice("Sertifikat diperbarui.");
      closeEdit();
      await load();
    } catch (err) {
      setEditError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan sertifikat");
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
      await certificatesApi.remove(deleteId);
      if (deleteId === editId) { setEditId(null); setEditForm(emptyForm); }
      setDeleteId(null);
      await load();
      setNotice("Sertifikat berhasil dihapus.");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menghapus sertifikat");
    } finally {
      setDeleting(false);
    }
  }

  const editingItem = editId ? items.find((item) => item.id === editId) : null;
  const editingImageUrl = getMediaUrl(editingItem?.imageUrl);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Sertifikat"
        description="Unggah sertifikat halal, izin PIRT, dan sertifikasi lain untuk ditampilkan di beranda."
        help="Gunakan foto atau pindaian yang terbaca jelas. Judul singkat membantu pengunjung memahami isi sertifikat."
      />

      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">{error}</p>}
      {notice && <p className="rounded-lg bg-emerald-50 px-4 py-3 text-body-sm text-emerald-700">{notice}</p>}

      <div>
        <Button onClick={openCreate}>
          <Icon name="plus" size={16} />
          Tambah sertifikat
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" label="Memuat sertifikat" /></div>
      ) : items.length === 0 ? (
        <EmptyState title="Belum ada sertifikat" description="Unggah sertifikat pertama melalui formulir di atas." />
      ) : (
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {items.map((item) => {
            const imageUrl = getMediaUrl(item.imageUrl);
            return (
              <div key={item.id} className="surface-card overflow-hidden">
                <div className="aspect-[3/4] bg-white">
                  {imageUrl ? (
                    <ResponsiveImage src={imageUrl} mediaPath={item.imageUrl} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" alt={item.title} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-ink-variant"><Icon name="image" size={28} /></div>
                  )}
                </div>
                <div className="space-y-2 p-4">
                  <p className="font-headline text-title-md text-ink">{item.title}</p>
                  <p className="font-body text-body-sm text-ink-variant">{[item.issuer, item.issuedYear ? `Tahun ${item.issuedYear}` : null].filter(Boolean).join(" · ") || "—"}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button size="sm" variant="outline" onClick={() => startEdit(item)}><Icon name="edit" size={14} />Edit</Button>
                    <Button size="sm" variant="danger" onClick={() => setDeleteId(item.id)} aria-label={`Hapus sertifikat ${item.title}`}><Icon name="trash" size={14} /></Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={createOpen} title="Tambah sertifikat" onClose={closeCreate}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {createError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">{createError}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Judul" name="title" value={form.title} onChange={(e) => update("title", e.target.value)} required placeholder="Sertifikat Halal" hint="Contoh: Sertifikat Halal, Izin PIRT" />
            <FormField label="Penerbit" name="issuer" value={form.issuer} onChange={(e) => update("issuer", e.target.value)} placeholder="MUI" hint="Lembaga yang menerbitkan" />
            <FormField label="Tahun terbit" name="issuedYear" type="number" min={1900} max={2100} value={form.issuedYear} onChange={(e) => update("issuedYear", e.target.value)} placeholder="2020" hint="Tahun penerbitan (opsional)" />
            <FormField label="Urutan" name="sortOrder" type="number" value={form.sortOrder} onChange={(e) => update("sortOrder", e.target.value)} hint="Kecil tampil lebih dulu" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="certificate-image" className="block font-label text-label-sm uppercase text-ink-variant">Foto sertifikat *</label>
            <div className="rounded-xl border-2 border-dashed border-brand-300 bg-brand-50/70 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                  <Icon name="image" size={22} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-body text-body-sm font-medium text-ink">Pilih foto sertifikat</p>
                  <p className="mb-2 font-body text-body-sm text-ink-variant">JPG, PNG, atau WebP maksimal 5 MB.</p>
                  <input ref={fileRef} id="certificate-image" type="file" accept={IMAGE_ACCEPT_ATTRIBUTE} onChange={handleImageChange} className="block w-full cursor-pointer font-body text-body-sm text-ink-variant file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:font-label file:text-label-sm file:uppercase file:text-white hover:file:bg-brand-700" />
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={saving}>Simpan</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!editId} title="Edit sertifikat" onClose={closeEdit}>
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {editError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">{editError}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Judul" name="edit-title" value={editForm.title} onChange={(e) => updateEdit("title", e.target.value)} required placeholder="Sertifikat Halal" hint="Contoh: Sertifikat Halal, Izin PIRT" />
            <FormField label="Penerbit" name="edit-issuer" value={editForm.issuer} onChange={(e) => updateEdit("issuer", e.target.value)} placeholder="MUI" hint="Lembaga yang menerbitkan" />
            <FormField label="Tahun terbit" name="edit-issuedYear" type="number" min={1900} max={2100} value={editForm.issuedYear} onChange={(e) => updateEdit("issuedYear", e.target.value)} placeholder="2020" hint="Tahun penerbitan (opsional)" />
            <FormField label="Urutan" name="edit-sortOrder" type="number" value={editForm.sortOrder} onChange={(e) => updateEdit("sortOrder", e.target.value)} hint="Kecil tampil lebih dulu" />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="edit-certificate-image" className="block font-label text-label-sm uppercase text-ink-variant">Foto sertifikat (opsional)</label>
            <div className="rounded-xl border-2 border-dashed border-brand-300 bg-brand-50/70 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                  <Icon name="image" size={22} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-body text-body-sm font-medium text-ink">Pilih foto baru (opsional)</p>
                  <p className="mb-2 font-body text-body-sm text-ink-variant">Biarkan kosong untuk mempertahankan foto saat ini.</p>
                  <input ref={editFileRef} id="edit-certificate-image" type="file" accept={IMAGE_ACCEPT_ATTRIBUTE} onChange={handleEditImageChange} className="block w-full cursor-pointer font-body text-body-sm text-ink-variant file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:font-label file:text-label-sm file:uppercase file:text-white hover:file:bg-brand-700" />
                </div>
              </div>
            </div>
          </div>
          {editingImageUrl && (
            <div className="flex items-center gap-3 rounded-xl bg-canvas p-3">
              <ResponsiveImage src={editingImageUrl} mediaPath={editingItem?.imageUrl} sizes="80px" alt={editingItem?.title ?? "Sertifikat saat ini"} className="h-20 w-20 rounded-lg object-cover" />
              <p className="font-body text-body-sm text-ink-variant">Foto saat ini. Unggah file baru untuk menggantinya.</p>
            </div>
          )}
          <div className="flex justify-end">
            <Button type="submit" loading={editSaving}>Simpan perubahan</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} title="Hapus sertifikat?" message="Sertifikat ini akan dihapus dari beranda. Tindakan tidak dapat dibatalkan." loading={deleting} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} />
    </div>
  );
}
