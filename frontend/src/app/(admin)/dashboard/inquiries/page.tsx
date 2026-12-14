"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { Spinner } from "@/components/atoms/Spinner";
import { Icon } from "@/components/atoms/Icon";
import { EmptyState } from "@/components/fragments/EmptyState";
import { ConfirmDialog } from "@/components/fragments/ConfirmDialog";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { inquiriesApi } from "@/features/inquiries/services/inquiriesApi";
import { Inquiry, InquiryStatus } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";
import { formatDate, getWhatsAppUrl } from "@/lib/utils";

const STATUS_LABELS: Record<InquiryStatus, string> = {
  new: "Baru",
  contacted: "Dihubungi",
  closed: "Selesai",
};

const STATUS_TONES: Record<InquiryStatus, "warning" | "brand" | "success"> = {
  new: "warning",
  contacted: "brand",
  closed: "success",
};

const FILTERS: { value: "" | InquiryStatus; label: string }[] = [
  { value: "", label: "Semua" },
  { value: "new", label: "Baru" },
  { value: "contacted", label: "Dihubungi" },
  { value: "closed", label: "Selesai" },
];

export default function AdminInquiriesPage() {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [filter, setFilter] = useState<"" | InquiryStatus>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async (status: "" | InquiryStatus) => {
    setLoading(true);
    try {
      setItems(await inquiriesApi.list(status));
      setError(null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal memuat permintaan");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(filter);
  }, [filter, load]);

  async function handleStatus(id: string, status: InquiryStatus) {
    setBusyId(id);
    setError(null);
    setNotice(null);
    try {
      await inquiriesApi.updateStatus(id, status);
      setItems((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
      setNotice(`Status diperbarui menjadi "${STATUS_LABELS[status]}".`);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal memperbarui status");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    setError(null);
    setNotice(null);
    try {
      await inquiriesApi.remove(deleteId);
      setItems((prev) => prev.filter((item) => item.id !== deleteId));
      setDeleteId(null);
      setNotice("Permintaan berhasil dihapus.");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Gagal menghapus permintaan");
    } finally {
      setDeleting(false);
    }
  }

  const newCount = items.filter((item) => item.status === "new").length;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Kotak Masuk"
        description="Permintaan dari formulir beranda. Tindak lanjuti melalui WhatsApp."
        help="Ubah status menjadi Dihubungi setelah menghubungi peminat, lalu Selesai jika sudah tuntas. Status baru memudahkan Anda memilah antrean."
        actions={<Badge tone="warning">{newCount} baru</Badge>}
      />

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-body-sm text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-lg bg-emerald-50 px-4 py-3 text-body-sm text-emerald-700">{notice}</p>
      )}

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.value || "all"}
            type="button"
            onClick={() => setFilter(option.value)}
            aria-pressed={filter === option.value}
            className={
              filter === option.value
                ? "rounded-full bg-brand-600 px-4 py-2 font-label text-label-sm uppercase text-white"
                : "rounded-full bg-warmstone px-4 py-2 font-label text-label-sm uppercase text-ink hover:bg-mint"
            }
          >
            {option.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" label="Memuat permintaan" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Belum ada permintaan"
          description="Permintaan yang dikirim melalui formulir beranda akan muncul di sini."
        />
      ) : (
        <ul className="space-y-4">
          {items.map((item) => {
            const waUrl = getWhatsAppUrl(
              item.phone,
              `Halo ${item.name}, terima kasih sudah menghubungi Nur'Qulbi.`
            );
            return (
              <li key={item.id} className="surface-card p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-headline text-title-md text-ink">{item.name}</p>
                      <Badge tone={STATUS_TONES[item.status]}>
                        {STATUS_LABELS[item.status]}
                      </Badge>
                      <span className="font-body text-body-sm text-ink-variant">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-1 font-body text-body-sm text-ink-variant">
                      <span className="inline-flex items-center gap-1.5">
                        <Icon name="whatsapp" size={14} />
                        {item.phone}
                      </span>
                      {item.productName && <span>Menu: {item.productName}</span>}
                      {item.quantity != null && <span>Jumlah: {item.quantity}</span>}
                      {item.eventDate && <span>Acara: {item.eventDate}</span>}
                      <span>Sumber: {item.source}</span>
                    </div>

                    {item.message && (
                      <p className="whitespace-pre-line rounded-lg bg-white/70 px-3 py-2 font-body text-body-sm text-ink">
                        {item.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row lg:flex-col lg:items-stretch">
                    <select
                      value={item.status}
                      onChange={(e) => handleStatus(item.id, e.target.value as InquiryStatus)}
                      disabled={busyId === item.id}
                      aria-label={`Ubah status untuk ${item.name}`}
                      className="h-9 rounded-sm border border-outline-variant bg-white px-2 font-body text-body-sm text-ink focus:border-brand-600 focus:outline-none focus:ring-0"
                    >
                      {(Object.keys(STATUS_LABELS) as InquiryStatus[]).map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-600 px-3 font-label text-label-sm uppercase text-white hover:bg-brand-700"
                        >
                          <Icon name="whatsapp" size={14} />
                          Balas
                        </a>
                      )}
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => setDeleteId(item.id)}
                        aria-label={`Hapus permintaan ${item.name}`}
                      >
                        <Icon name="trash" size={14} />
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={!!deleteId}
        title="Hapus permintaan?"
        message="Permintaan ini akan dihapus permanen. Tindakan tidak dapat dibatalkan."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

