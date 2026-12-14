"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { FormField, FormTextareaField } from "@/components/molecules/FormField";
import { inquiriesApi } from "@/features/inquiries/services/inquiriesApi";
import { ApiRequestError } from "@/services/apiClient";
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

export interface InquirySectionProps {
  content: Content | null;
}

export function InquirySection({ content }: InquirySectionProps) {
  const [form, setForm] = useState<FormState>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const whatsappUrl = getWhatsAppUrl(
    content?.whatsappNumber,
    `Halo ${content?.businessName ?? "Nur'Qulbi"}, saya ingin bertanya tentang pesanan.`
  );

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
      const message =
        err instanceof ApiRequestError
          ? err.message
          : "Terjadi kesalahan. Silakan coba lagi atau hubungi kami via WhatsApp.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="peminat"
      aria-labelledby="inquiry-title"
      className="relative overflow-hidden bg-brand-600 px-gutter-md py-16 text-white md:px-gutter-lg md:py-20 lg:px-gutter-xl lg:py-24"
    >
      <div className="pointer-events-none absolute -right-20 -top-16 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl gap-10 lg:grid-cols-[.9fr_1.1fr] lg:gap-14">
        <div>
          <span className="font-label text-label-sm uppercase tracking-[.2em] text-brand-100">
            Formulir peminat
          </span>
          <h2
            id="inquiry-title"
            className="mt-3 font-display text-display-lg-mobile font-extrabold lg:text-display-lg"
          >
            Tertarik memesan? Beri tahu kami.
          </h2>
          <p className="mt-4 max-w-md font-body text-body-md leading-7 text-white/85">
            Isi formulir singkat di samping. Tim kami akan menghubungi Anda untuk konfirmasi
            menu, jumlah, jadwal, dan total harga. Tidak ada pembayaran di muka.
          </p>

          <ul className="mt-6 space-y-3 font-body text-body-sm text-white/85">
            {[
              "Dibalas melalui WhatsApp pada jam kerja",
              "Bisa konsultasi menu dan anggaran",
              "Data hanya digunakan untuk kebutuhan pesanan",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Icon name="check-circle" size={18} className="mt-0.5 shrink-0 text-brand-100" />
                {item}
              </li>
            ))}
          </ul>

          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-label text-label-sm uppercase text-ink transition-colors hover:bg-mint"
            >
              <Icon name="whatsapp" size={17} className="text-brand-600" />
              Lebih cepat via WhatsApp
            </a>
          )}
        </div>

        <div className="rounded-2xl bg-white p-6 text-ink shadow-[0_30px_80px_-40px_rgba(0,0,0,.4)] sm:p-8">
          {success ? (
            <div className="flex flex-col items-center py-10 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-600">
                <Icon name="check-circle" size={32} />
              </span>
              <p className="mt-4 font-headline text-headline-md">Terima kasih!</p>
              <p className="mt-2 font-body text-body-sm leading-6 text-ink-variant">{success}</p>
              <Button
                type="button"
                variant="outline"
                className="mt-6"
                onClick={() => setSuccess(null)}
              >
                Kirim permintaan lain
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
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

              <div className="grid gap-4 sm:grid-cols-2">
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
              />

              <FormTextareaField
                label="Catatan tambahan"
                name="message"
                rows={4}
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
                <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 font-body text-body-sm text-red-700">
                  {error}
                </p>
              )}

              <Button type="submit" loading={submitting} size="lg" className="w-full">
                Kirim permintaan
              </Button>
              <p className="text-center font-body text-body-sm text-ink-variant">
                Dengan mengirim, Anda setuju dihubungi oleh admin kami.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
