"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Spinner } from "@/components/atoms/Spinner";
import { Icon } from "@/components/atoms/Icon";
import { EmptyState } from "@/components/fragments/EmptyState";
import { ConfirmDialog } from "@/components/fragments/ConfirmDialog";
import { FormField, FormTextareaField } from "@/components/molecules/FormField";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { FaqPayload, faqsApi } from "@/features/faqs/services/faqsApi";
import { FaqItem } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";

const emptyForm: FaqPayload = { question: "", answer: "", sortOrder: "0" };

export default function AdminFaqsPage() {
  const [items, setItems] = useState<FaqItem[]>([]);
  const [form, setForm] = useState<FaqPayload>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  function reset() {
    setForm(emptyForm);
    setEditingId(null);
  }

  function startEdit(item: FaqItem) {
    setEditingId(item.id);
    setForm({
      question: item.question,
      answer: item.answer,
      sortOrder: String(item.sortOrder),
    });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.question.trim() || !form.answer.trim()) {
      setError("Pertanyaan dan jawaban wajib diisi.");
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      if (editingId) {
        await faqsApi.update(editingId, form);
        setNotice("FAQ diperbarui.");
      } else {
        await faqsApi.create(form);
        setNotice("FAQ ditambahkan.");
      }
      reset();
      await load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menyimpan FAQ");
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

      <form onSubmit={handleSubmit} className="surface-card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <Text variant="h4">{editingId ? "Edit FAQ" : "Tambah FAQ"}</Text>
          {editingId && (
            <Button type="button" size="sm" variant="ghost" onClick={reset}>
              Batal edit
            </Button>
          )}
        </div>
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
        <Button type="submit" loading={saving}>
          {editingId ? "Simpan perubahan" : "Tambah FAQ"}
        </Button>
      </form>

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

