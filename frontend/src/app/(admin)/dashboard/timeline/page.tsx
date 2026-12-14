"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Spinner } from "@/components/atoms/Spinner";
import { Icon } from "@/components/atoms/Icon";
import { EmptyState } from "@/components/fragments/EmptyState";
import { ConfirmDialog } from "@/components/fragments/ConfirmDialog";
import { Modal } from "@/components/fragments/Modal";
import { FormField, FormTextareaField } from "@/components/molecules/FormField";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { timelineApi, TimelinePayload } from "@/features/timeline/services/timelineApi";
import { TimelineEvent } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";

const emptyForm: TimelinePayload = { year: "", title: "", description: "", sortOrder: "0" };

export default function AdminTimelinePage() {
  const [items, setItems] = useState<TimelineEvent[]>([]);
  const [form, setForm] = useState<TimelinePayload>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<TimelinePayload>(emptyForm);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await timelineApi.list());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal memuat riwayat");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function update<K extends keyof TimelinePayload>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateEdit<K extends keyof TimelinePayload>(key: K, value: string) {
    setEditForm((prev) => ({ ...prev, [key]: value }));
  }

  function reset() {
    setForm(emptyForm);
    setCreateError(null);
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

  function startEdit(item: TimelineEvent) {
    setEditId(item.id);
    setEditForm({
      year: String(item.year),
      title: item.title,
      description: item.description ?? "",
      sortOrder: String(item.sortOrder),
    });
    setEditError(null);
  }

  function closeEdit() {
    if (editSaving) return;
    setEditId(null);
    setEditForm(emptyForm);
    setEditError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.year.trim() || !form.title.trim()) {
      setCreateError("Tahun dan judul wajib diisi.");
      return;
    }
    setSaving(true);
    setCreateError(null);
    setNotice(null);
    try {
      await timelineApi.create(form);
      setNotice("Riwayat ditambahkan.");
      setCreateOpen(false);
      reset();
      await load();
    } catch (err) {
      setCreateError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan riwayat");
    } finally {
      setSaving(false);
    }
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editId) return;
    if (!editForm.year.trim() || !editForm.title.trim()) {
      setEditError("Tahun dan judul wajib diisi.");
      return;
    }
    setEditSaving(true);
    setEditError(null);
    setNotice(null);
    try {
      await timelineApi.update(editId, editForm);
      setNotice("Riwayat diperbarui.");
      closeEdit();
      await load();
    } catch (err) {
      setEditError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan riwayat");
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
      await timelineApi.remove(deleteId);
      setDeleteId(null);
      await load();
      setNotice("Riwayat berhasil dihapus.");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menghapus riwayat");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Sejarah / Timeline"
        description="Kelola tonggak perjalanan usaha yang tampil pada bagian cerita di beranda."
        help="Tambahkan momen penting seperti awal berdiri, pembukaan cabang, atau sertifikasi. Tahun dan judul cukup singkat."
      />

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-lg bg-emerald-50 px-4 py-3 text-body-sm text-emerald-700">{notice}</p>
      )}

      <div>
        <Button onClick={openCreate}>
          <Icon name="plus" size={16} />
          Tambah riwayat
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Memuat riwayat" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Belum ada riwayat"
          description="Tambahkan tonggak perjalanan usaha melalui formulir di atas."
        />
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="card-3d-stone flex flex-col gap-3 rounded-xl bg-warmstone p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <span className="rounded-full bg-brand-50 px-3 py-1 font-label text-label-sm font-semibold text-brand-700">
                  {item.year}
                </span>
                <div>
                  <p className="font-headline text-title-md text-ink">{item.title}</p>
                  {item.description && (
                    <p className="mt-1 font-body text-body-sm text-ink-variant">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button size="sm" variant="outline" onClick={() => startEdit(item)}>
                  <Icon name="edit" size={14} />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => setDeleteId(item.id)}
                  aria-label={`Hapus riwayat ${item.title}`}
                >
                  <Icon name="trash" size={14} />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={createOpen} title="Tambah riwayat" onClose={closeCreate}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {createError && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">
              {createError}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-[140px_1fr_140px]">
            <FormField
              label="Tahun"
              name="year"
              type="number"
              min={1900}
              max={2100}
              value={form.year}
              onChange={(e) => update("year", e.target.value)}
              required
              placeholder="1994"
              hint="Tahun momen terjadi"
            />
            <FormField
              label="Judul"
              name="title"
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              required
              placeholder="Awal berdiri"
              hint="Ringkas, mis. Awal berdiri"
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
          <FormTextareaField
            label="Deskripsi"
            name="description"
            rows={3}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Ceritakan momen penting ini..."
            hint="1–3 kalimat. Fokus pada hal yang membuat usaha berkembang."
          />
          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              Simpan
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!editId} title="Edit riwayat" onClose={closeEdit}>
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {editError && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">
              {editError}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-[140px_1fr_140px]">
            <FormField
              label="Tahun"
              name="edit-year"
              type="number"
              min={1900}
              max={2100}
              value={editForm.year}
              onChange={(e) => updateEdit("year", e.target.value)}
              required
              placeholder="1994"
              hint="Tahun momen terjadi"
            />
            <FormField
              label="Judul"
              name="edit-title"
              value={editForm.title}
              onChange={(e) => updateEdit("title", e.target.value)}
              required
              placeholder="Awal berdiri"
              hint="Ringkas, mis. Awal berdiri"
            />
            <FormField
              label="Urutan"
              name="edit-sortOrder"
              type="number"
              value={editForm.sortOrder}
              onChange={(e) => updateEdit("sortOrder", e.target.value)}
              hint="Kecil tampil lebih dulu"
            />
          </div>
          <FormTextareaField
            label="Deskripsi"
            name="edit-description"
            rows={3}
            value={editForm.description}
            onChange={(e) => updateEdit("description", e.target.value)}
            placeholder="Ceritakan momen penting ini..."
            hint="1–3 kalimat. Fokus pada hal yang membuat usaha berkembang."
          />
          <div className="flex justify-end">
            <Button type="submit" loading={editSaving}>
              Simpan perubahan
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Hapus riwayat?"
        message="Riwayat ini akan dihapus dari beranda. Tindakan tidak dapat dibatalkan."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
