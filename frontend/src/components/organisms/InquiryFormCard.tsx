"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Icon } from "@/components/atoms/Icon";
import { FormField, FormTextareaField } from "@/components/molecules/FormField";
import { useProducts } from "@/features/products/hooks/useProducts";
import { getProductOrderUnit, getWhatsAppUrl } from "@/lib/utils";
import { Content } from "@/types/database";
import { CartItem, ProductPickerDialog } from "./ProductPickerDialog";

interface FormState {
  name: string;
  phone: string;
  eventDate: string;
  message: string;
  website: string;
}

const initialForm: FormState = {
  name: "",
  phone: "",
  eventDate: "",
  message: "",
  website: "",
};

export function InquiryFormCard({ content }: { content: Content | null }) {
  const [form, setForm] = useState<FormState>(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const { products, loading, error: productsError } = useProducts();

  function update<K extends keyof FormState>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function addProduct(
    product: (typeof products)[number],
    quantity: number
  ) {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity } : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          category: product.category,
          unit: getProductOrderUnit(product.category),
          quantity,
        },
      ];
    });
  }

  function changeQuantity(productId: string, quantity: number) {
    if (quantity < 1) {
      removeProduct(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity } : item))
    );
  }

  function removeProduct(productId: string) {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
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

    const orderLines = cart.map(
      (item) => `  • ${item.name}: ${item.quantity} ${item.unit}`
    );
    const lines = [
      `Halo ${content?.businessName ?? "Nur'Qulbi"}, saya ingin mengirim permintaan.`,
      "",
      `*Nama:* ${form.name.trim()}`,
      `*Nomor WhatsApp:* ${form.phone.trim()}`,
      orderLines.length > 0
        ? ["*Menu yang diminati:*", ...orderLines].join("\n")
        : null,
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
    <>
      <div data-spotlight className="spotlight-card surface-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="font-label text-label-sm uppercase tracking-[.16em] text-brand-600">
              Formulir peminat
            </span>
            <h3 className="mt-1 font-display text-headline-md font-bold text-ink">
              Beri tahu kebutuhan Anda
            </h3>
          </div>
          <span className="animate-float-soft grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 shadow-soft">
            <Icon name="sparkles" size={20} />
          </span>
        </div>
        <p className="mt-2 font-body text-body-sm leading-6 text-ink-variant">
          Pesanan Anda akan diteruskan langsung ke admin Nur'Qulbi melalui WhatsApp. Belum perlu
          pembayaran di muka.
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

          <div className="space-y-1.5">
            <span className="block font-label text-label-sm uppercase text-ink-variant">
              Menu yang diminati
            </span>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="flex w-full items-center justify-between gap-3 rounded-sm border border-outline-variant bg-white px-3 py-2 text-left font-body text-body-md text-ink-variant transition hover:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
            >
              <span className="truncate">
                {cart.length === 0
                  ? "Klik untuk memilih menu"
                  : `${cart.length} menu dipilih — ${cart
                      .map((item) => `${item.name} (${item.quantity} ${item.unit})`)
                      .join(", ")}`}
              </span>
              <Icon name="chevron-down" size={18} className="shrink-0 text-brand-600" />
            </button>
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

      <ProductPickerDialog
        open={pickerOpen}
        products={products}
        loading={loading}
        error={productsError}
        cart={cart}
        onClose={() => setPickerOpen(false)}
        onAdd={addProduct}
        onChangeQuantity={changeQuantity}
        onRemove={removeProduct}
        onDone={() => setPickerOpen(false)}
      />
    </>
  );
}
