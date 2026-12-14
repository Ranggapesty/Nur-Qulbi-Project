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
import { FaqPayload, faqsApi } from "@/features/faqs/services/faqsApi";
import { FaqItem } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";

const emptyForm: FaqPayload = { question: "", answer: "", sortOrder: "0" };

export default function AdminFaqsPage() {
  const [items, setItems] = useState<FaqItem[]>([]);
  const [form, setForm] = useState<FaqPayload>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FaqPayload>(emptyForm);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await faqsApi.list());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal memuat FAQ");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function update<K extends keyof FaqPayload>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function updateEdit<K extends keyof FaqPayload>(key: K, value: string) {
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

  function startEdit(item: FaqItem) {
    setEditId(item.id);
    setEditForm({
      question: item.question,
      answer: item.answer,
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
    if (!form.question.trim() || !form.answer.trim()) {
      setCreateError("Pertanyaan dan jawaban wajib diisi.");
      return;
    }
    setSaving(true);
    setCreateError(null);
    setNotice(null);
    try {
      await faqsApi.create(form);
      setNotice("FAQ ditambahkan.");
      setCreateOpen(false);
      reset();
      await load();
    } catch (err) {
      setCreateError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan FAQ");
    } finally {
      setSaving(false);
    }
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editId) return;
    if (!editForm.question.trim() || !editForm.answer.trim()) {
      setEditError("Pertanyaan dan jawaban wajib diisi.");
      return;
    }
    setEditSaving(true);
    setEditError(null);
    setNotice(null);
    try {
      await faqsApi.update(editId, editForm);
      setNotice("FAQ diperbarui.");
      closeEdit();
      await load();
    } catch (err) {
      setEditError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan FAQ");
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
      await faqsApi.remove(deleteId);
      setDeleteId(null);
      await load();
      setNotice("FAQ berhasil dihapus.");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menghapus FAQ");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="FAQ"
        description="Kelola pertanyaan yang sering diajukan. FAQ juga membantu SEO melalui structured data."
        help="Tulis pertanyaan seperti yang dicari pelanggan, lalu jawab singkat dan jelas. Urutan tampil mengikuti urutan data."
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
          Tambah FAQ
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Memuat FAQ" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Belum ada FAQ"
          description="Tambahkan pertanyaan pertama melalui formulir di atas."
        />
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="surface-card p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-headline text-title-md text-ink">{item.question}</p>
                  <p className="mt-1 whitespace-pre-line font-body text-body-sm text-ink-variant">
                    {item.answer}
                  </p>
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
                    aria-label={`Hapus FAQ ${item.question}`}
                  >
                    <Icon name="trash" size={14} />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={createOpen} title="Tambah FAQ" onClose={closeCreate}>
        <form onSubmit={handleSubmit} className="space-y-4">
          {createError && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">
              {createError}
            </p>
          )}
          <FormField
            label="Pertanyaan"
            name="question"
            value={form.question}
            onChange={(e) => update("question", e.target.value)}
            required
            placeholder="Bagaimana cara memesan?"
            hint="Tulis pertanyaan seperti yang biasa dicari pelanggan"
          />
          <FormTextareaField
            label="Jawaban"
            name="answer"
            rows={4}
            value={form.answer}
            onChange={(e) => update("answer", e.target.value)}
            required
            placeholder="Tuliskan jawaban yang jelas..."
            hint="Jawab singkat dan langsung. Sebutkan langkah atau kontak jika perlu."
          />
          <FormField
            label="Urutan"
            name="sortOrder"
            type="number"
            value={form.sortOrder}
            onChange={(e) => update("sortOrder", e.target.value)}
            hint="Kecil tampil lebih dulu"
          />
          <div className="flex justify-end">
            <Button type="submit" loading={saving}>
              Simpan
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!editId} title="Edit FAQ" onClose={closeEdit}>
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {editError && (
            <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">
              {editError}
            </p>
          )}
          <FormField
            label="Pertanyaan"
            name="edit-question"
            value={editForm.question}
            onChange={(e) => updateEdit("question", e.target.value)}
            required
            placeholder="Bagaimana cara memesan?"
            hint="Tulis pertanyaan seperti yang biasa dicari pelanggan"
          />
          <FormTextareaField
            label="Jawaban"
            name="edit-answer"
            rows={4}
            value={editForm.answer}
            onChange={(e) => updateEdit("answer", e.target.value)}
            required
            placeholder="Tuliskan jawaban yang jelas..."
            hint="Jawab singkat dan langsung. Sebutkan langkah atau kontak jika perlu."
          />
          <FormField
            label="Urutan"
            name="edit-sortOrder"
            type="number"
            value={editForm.sortOrder}
            onChange={(e) => updateEdit("sortOrder", e.target.value)}
            hint="Kecil tampil lebih dulu"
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
        title="Hapus FAQ?"
        message="Pertanyaan ini akan dihapus dari website. Tindakan tidak dapat dibatalkan."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
