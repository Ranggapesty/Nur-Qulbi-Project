"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { FormField, FormTextareaField } from "@/components/molecules/FormField";
import { inquiriesApi } from "@/features/inquiries/services/inquiriesApi";
import { ApiRequestError } from "@/services/apiClient";
import { Content } from "@/types/database";

interface FormState {
  name: string;
  phone: string;
  productName: string;
  quantity: string;
  eventDate: string;
  message: string;
  website: string;
}

const initialForm: FormState = {
  name: "",
  phone: "",
  productName: "",
  quantity: "",
  eventDate: "",
  message: "",
  website: "",
};

export function InquiryFormCard({ content }: { content: Content | null }) {
  const [form, setForm] = useState<FormState>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof FormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.name.trim() || !form.phone.trim()) {
      setError("Nama dan nomor telepon wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      await inquiriesApi.create({
        name: form.name.trim(),
        phone: form.phone.trim(),
        productName: form.productName.trim() || undefined,
        quantity: form.quantity.trim() || undefined,
        eventDate: form.eventDate.trim() || undefined,
        message: form.message.trim() || undefined,
        source: "landing",
        website: form.website,
      });
      setSuccess(
        "Terima kasih! Permintaan Anda sudah kami terima. Admin akan menghubungi Anda melalui WhatsApp."
      );
      setForm(initialForm);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Terjadi kesalahan. Silakan coba lagi atau hubungi kami via WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="surface-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="font-label text-label-sm uppercase tracking-[.16em] text-brand-600">
            Formulir peminat
          </span>
          <h3 className="mt-1 font-display text-headline-md font-bold text-ink">
            Beri tahu kebutuhan Anda
          </h3>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
          <Icon name="sparkles" size={20} />
        </span>
      </div>
      <p className="mt-2 font-body text-body-sm leading-6 text-ink-variant">
        Tim {content?.businessName ?? "Nur'Qulbi"} akan menghubungi Anda untuk konfirmasi menu,
        jumlah, jadwal, dan total harga. Tidak ada pembayaran di muka.
      </p>

      {success ? (
        <div className="mt-6 flex flex-col items-center rounded-xl bg-brand-50/70 px-5 py-8 text-center animate-reveal-scale">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-brand-600 shadow-soft">
            <Icon name="check-circle" size={30} />
          </span>
          <p className="mt-3 font-headline text-title-md font-bold text-ink">Terima kasih!</p>
          <p className="mt-1 max-w-sm font-body text-body-sm leading-6 text-ink-variant">
            {success}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-5"
            onClick={() => setSuccess(null)}
          >
            Kirim permintaan lain
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <FormField
              label="Nama"
              name="name"
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Nama Anda"
              autoComplete="name"
            />
            <FormField
              label="Nomor WhatsApp"
              name="phone"
              required
              type="tel"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              placeholder="08xxxxxxxxxx"
              autoComplete="tel"
            />
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <FormField
              label="Menu yang diminati"
              name="productName"
              value={form.productName}
              onChange={(e) => update("productName", e.target.value)}
              placeholder="Contoh: Snack Box Nusantara"
            />
            <FormField
              label="Jumlah pesanan"
              name="quantity"
              type="number"
              min={0}
              value={form.quantity}
              onChange={(e) => update("quantity", e.target.value)}
              placeholder="Contoh: 30"
            />
          </div>

          <FormField
            label="Tanggal acara"
            name="eventDate"
            type="date"
            value={form.eventDate}
            onChange={(e) => update("eventDate", e.target.value)}
            hint="Opsional — kosongkan jika belum menentukan tanggal."
          />

          <FormTextareaField
            label="Catatan tambahan"
            name="message"
            rows={3}
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
            placeholder="Ceritakan kebutuhan acara Anda (opsional)"
          />

          <div aria-hidden className="hidden">
            <label htmlFor="inquiry-website">Website</label>
            <input
              id="inquiry-website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => update("website", e.target.value)}
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 font-body text-body-sm text-red-700">
              {error}
            </p>
          )}

          <Button
            type="submit"
            loading={submitting}
            size="lg"
            className="w-full justify-center py-3"
          >
            Kirim permintaan
            {!submitting && <Icon name="arrow-right" size={16} />}
          </Button>
          <p className="text-center font-body text-body-sm text-ink-variant">
            Dengan mengirim, Anda setuju dihubungi oleh admin kami.
          </p>
        </form>
      )}
    </div>
  );
}
