"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { FormField, FormTextareaField } from "@/components/molecules/FormField";
import { getWhatsAppUrl } from "@/lib/utils";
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
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof FormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!form.name.trim() || !form.phone.trim()) {
      setError("Nama dan nomor telepon wajib diisi.");
      return;
    }

    const waUrl = getWhatsAppUrl(content?.whatsappNumber);
    if (!waUrl) {
      setError("Nomor WhatsApp tujuan belum tersedia. Silakan coba lagi nanti.");
      return;
    }

    const lines = [
      `Halo ${content?.businessName ?? "Nur'Qulbi"}, saya ingin mengirim permintaan.`,
      "",
      `*Nama:* ${form.name.trim()}`,
      `*Nomor WhatsApp:* ${form.phone.trim()}`,
      form.productName.trim() ? `*Menu yang diminati:* ${form.productName.trim()}` : null,
      form.quantity.trim() ? `*Jumlah pesanan:* ${form.quantity.trim()}` : null,
      form.eventDate.trim() ? `*Tanggal acara:* ${form.eventDate.trim()}` : null,
      form.message.trim() ? `*Catatan tambahan:* ${form.message.trim()}` : null,
    ].filter((line): line is string => line !== null);

    const message = lines.join("\n");
    const url = getWhatsAppUrl(content?.whatsappNumber, message);
    if (!url) {
      setError("Nomor WhatsApp tujuan belum tersedia. Silakan coba lagi nanti.");
      return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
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

        <Button type="submit" size="lg" className="w-full justify-center py-3">
          <Icon name="whatsapp" size={18} />
          Kirim permintaan
        </Button>
        <p className="text-center font-body text-body-sm text-ink-variant">
          Anda akan diarahkan ke WhatsApp dengan pesan yang sudah terisi.
        </p>
      </form>
    </div>
  );
}
