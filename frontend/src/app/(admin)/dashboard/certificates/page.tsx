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
import { CertificatePayload, certificatesApi } from "@/features/certificates/services/certificatesApi";
import { Certificate } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";
import { IMAGE_ACCEPT_ATTRIBUTE, validateImageFile } from "@/lib/imageUpload";
import { getMediaUrl } from "@/lib/utils";

const emptyForm: CertificatePayload = { title: "", issuer: "", issuedYear: "", sortOrder: "0" };

export default function AdminCertificatesPage() {
  const [items, setItems] = useState<Certificate[]>([]);
  const [form, setForm] = useState<CertificatePayload>(emptyForm);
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

  function startEdit(item: Certificate) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      issuer: item.issuer ?? "",
      issuedYear: item.issuedYear != null ? String(item.issuedYear) : "",
      sortOrder: String(item.sortOrder),
    });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Judul sertifikat wajib diisi.");
      return;
    }
    if (!editingId && !form.image) {
      setError("Foto sertifikat wajib diunggah.");
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      if (editingId) {
        await certificatesApi.update(editingId, form);
        setNotice("Sertifikat diperbarui.");
      } else {
        await certificatesApi.create(form);
        setNotice("Sertifikat ditambahkan.");
      }
      reset();
      await load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan sertifikat");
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
      await certificatesApi.remove(deleteId);
      setDeleteId(null);
      await load();
      setNotice("Sertifikat berhasil dihapus.");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menghapus sertifikat");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Sertifikat"
        description="Unggah sertifikat halal, izin PIRT, dan sertifikasi lain untuk ditampilkan di beranda."
        help="Gunakan foto atau pindaian yang terbaca jelas. Judul singkat membantu pengunjung memahami isi sertifikat."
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
          <Text variant="h4">{editingId ? "Edit sertifikat" : "Tambah sertifikat"}</Text>
          {editingId && (
            <Button type="button" size="sm" variant="ghost" onClick={reset}>
              Batal edit
            </Button>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Judul"
            name="title"
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            required
            placeholder="Sertifikat Halal"
            hint="Contoh: Sertifikat Halal, Izin PIRT"
          />
          <FormField
            label="Penerbit"
            name="issuer"
            value={form.issuer}
            onChange={(e) => update("issuer", e.target.value)}
            placeholder="MUI"
            hint="Lembaga yang menerbitkan"
          />
          <FormField
            label="Tahun terbit"
            name="issuedYear"
            type="number"
            min={1900}
            max={2100}
            value={form.issuedYear}
            onChange={(e) => update("issuedYear", e.target.value)}
            placeholder="2020"
            hint="Tahun penerbitan (opsional)"
          />
          <FormField
            label="Urutan"
            name="sortOrder"
            type="number"
            value={form.sortOrder}
            onChange={(e) => update("sortOrder", e.target.value)}
            hint="Kecil tampil lebih dulu"
          />
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="certificate-image"
            className="block font-label text-label-sm uppercase text-ink-variant"
          >
            Foto sertifikat {editingId ? "(opsional)" : "*"}
          </label>
          <input
            ref={fileRef}
            id="certificate-image"
            type="file"
            accept={IMAGE_ACCEPT_ATTRIBUTE}
            onChange={handleImageChange}
            className="block w-full font-body text-body-sm text-ink-variant file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:font-label file:text-label-sm file:uppercase file:text-brand-600 hover:file:bg-mint"
          />
        </div>
        <Button type="submit" loading={saving}>
          {editingId ? "Simpan perubahan" : "Tambah sertifikat"}
        </Button>
      </form>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Memuat sertifikat" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Belum ada sertifikat"
          description="Unggah sertifikat pertama melalui formulir di atas."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const imageUrl = getMediaUrl(item.imageUrl);
            return (
              <div key={item.id} className="surface-card overflow-hidden">
                <div className="aspect-[3/4] bg-white">
                  {imageUrl ? (
                    <ResponsiveImage
                      src={imageUrl}
                      mediaPath={item.imageUrl}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      alt={item.title}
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
                  <p className="font-headline text-title-md text-ink">{item.title}</p>
                  <p className="font-body text-body-sm text-ink-variant">
                    {[item.issuer, item.issuedYear ? `Tahun ${item.issuedYear}` : null]
                      .filter(Boolean)
                      .join(" · ") || "—"}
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
                      aria-label={`Hapus sertifikat ${item.title}`}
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
        title="Hapus sertifikat?"
        message="Sertifikat ini akan dihapus dari beranda. Tindakan tidak dapat dibatalkan."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}


