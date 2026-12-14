"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { FormField, FormTextareaField } from "@/components/molecules/FormField";
import { Button } from "@/components/atoms/Button";
import { Spinner } from "@/components/atoms/Spinner";
import { Icon } from "@/components/atoms/Icon";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminSectionCard } from "@/components/admin/AdminSectionCard";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { contentApi } from "@/features/content/services/contentApi";
import { Content } from "@/types/database";
import { ApiRequestError } from "@/services/apiClient";
import { getMediaUrl } from "@/lib/utils";

interface FormState {
  businessName: string;
  tagline: string;
  aboutText: string;
  address: string;
  operatingHours: string;
  whatsappNumber: string;
  mapsUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  linktreeUrl: string;
  websiteUrl: string;
  historyText: string;
  establishedYear: string;
  ownerName: string;
  ownerTitle: string;
  ownerMessage: string;
}

const empty: FormState = {
  businessName: "",
  tagline: "",
  aboutText: "",
  address: "",
  operatingHours: "",
  whatsappNumber: "",
  mapsUrl: "",
  instagramUrl: "",
  facebookUrl: "",
  tiktokUrl: "",
  linktreeUrl: "",
  websiteUrl: "",
  historyText: "",
  establishedYear: "",
  ownerName: "",
  ownerTitle: "",
  ownerMessage: "",
};

function nullable(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export default function DashboardContentPage() {
  const [form, setForm] = useState<FormState>(empty);
  const [ownerPhotoUrl, setOwnerPhotoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    contentApi
      .get()
      .then((data) => {
        setForm({
          businessName: data.businessName ?? "",
          tagline: data.tagline ?? "",
          aboutText: data.aboutText ?? "",
          address: data.address ?? "",
          operatingHours: data.operatingHours ?? "",
          whatsappNumber: data.whatsappNumber ?? "",
          mapsUrl: data.mapsUrl ?? "",
          instagramUrl: data.instagramUrl ?? "",
          facebookUrl: data.facebookUrl ?? "",
          tiktokUrl: data.tiktokUrl ?? "",
          linktreeUrl: data.linktreeUrl ?? "",
          websiteUrl: data.websiteUrl ?? "",
          historyText: data.historyText ?? "",
          establishedYear: data.establishedYear != null ? String(data.establishedYear) : "",
          ownerName: data.ownerName ?? "",
          ownerTitle: data.ownerTitle ?? "",
          ownerMessage: data.ownerMessage ?? "",
        });
        setOwnerPhotoUrl(data.ownerPhotoUrl);
      })
      .catch((err: Error) => setMessage({ type: "error", text: err.message }))
      .finally(() => setLoading(false));
  }, []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const payload: Partial<Content> = {
        businessName: form.businessName.trim(),
        tagline: nullable(form.tagline),
        aboutText: nullable(form.aboutText),
        address: nullable(form.address),
        operatingHours: nullable(form.operatingHours),
        whatsappNumber: nullable(form.whatsappNumber),
        mapsUrl: nullable(form.mapsUrl),
        instagramUrl: nullable(form.instagramUrl),
        facebookUrl: nullable(form.facebookUrl),
        tiktokUrl: nullable(form.tiktokUrl),
        linktreeUrl: nullable(form.linktreeUrl),
        websiteUrl: nullable(form.websiteUrl),
        historyText: nullable(form.historyText),
        establishedYear: form.establishedYear ? Number(form.establishedYear) : null,
        ownerName: nullable(form.ownerName),
        ownerTitle: nullable(form.ownerTitle),
        ownerMessage: nullable(form.ownerMessage),
      };
      await contentApi.update(payload);
      setMessage({ type: "success", text: "Profil usaha berhasil disimpan." });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof ApiRequestError ? err.message : "Gagal menyimpan profil usaha.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handlePhotoUpload(file: File) {
    setMessage(null);
    try {
      const updated = await contentApi.uploadOwnerPhoto(file);
      setOwnerPhotoUrl(updated.ownerPhotoUrl);
      setMessage({ type: "success", text: "Foto pemilik berhasil diperbarui." });
      return true;
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof ApiRequestError ? err.message : "Gagal mengunggah foto.",
      });
      return false;
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" label="Memuat profil usaha" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <AdminPageHeader
        title="Profil Usaha"
        description="Semua informasi di halaman ini tampil di website publik. Perubahan langsung terlihat setelah disimpan."
        help="Isi data dengan ejaan yang rapi — nama usaha, alamat, dan kontak dipakai di halaman utama, footer, dan hasil pencarian Google."
        actions={
          <Link href="/" target="_blank">
            <Button variant="outline" size="sm">
              <Icon name="external-link" size={14} />
              Lihat website
            </Button>
          </Link>
        }
      />

      {message && (
        <p
          role="alert"
          className={
            message.type === "success"
              ? "sticky top-20 z-20 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-body-sm text-emerald-800 shadow-soft"
              : "sticky top-20 z-20 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-body-sm text-red-700 shadow-soft"
          }
        >
          {message.text}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 pb-20">
        <AdminSectionCard
          title="Identitas usaha"
          description="Nama, tagline, dan cerita singkat yang tampil paling atas di website."
          help="Tagline sebaiknya 1 kalimat pendek. Teks tentang usaha dipakai di beranda dan halaman Tentang Kami."
          icon="restaurant"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Nama usaha"
              name="businessName"
              value={form.businessName}
              onChange={(e) => update("businessName", e.target.value)}
              required
              hint="Contoh: Nur'Qulbi Catering"
            />
            <FormField
              label="Tagline"
              name="tagline"
              value={form.tagline}
              onChange={(e) => update("tagline", e.target.value)}
              placeholder="Cita rasa rumahan sejak 1994"
              hint="Kalimat pendek yang menggambarkan usaha Anda"
            />
          </div>
          <div className="mt-5">
            <FormTextareaField
              label="Tentang usaha"
              name="aboutText"
              rows={4}
              value={form.aboutText}
              onChange={(e) => update("aboutText", e.target.value)}
              placeholder="Jelaskan produk dan keunggulan usaha Anda..."
              hint="2“4 kalimat cukup. Hindari menyalin teks dari tempat lain."
            />
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <FormField
              label="Alamat"
              name="address"
              value={form.address}
              onChange={(e) => update("address", e.target.value)}
              placeholder="Jl. Contoh No. 1, Kota"
              hint="Dipakai untuk peta dan informasi kunjungan"
            />
            <FormField
              label="Jam operasional"
              name="operatingHours"
              value={form.operatingHours}
              onChange={(e) => update("operatingHours", e.target.value)}
              placeholder="Senin“Sabtu, 08.00“17.00"
              hint="Tulis dengan format yang mudah dibaca"
            />
          </div>
        </AdminSectionCard>

        <AdminSectionCard
          title="Cerita & pemilik"
          description="Bagian ini membangun kepercayaan: perjalanan usaha dan sambutan pemilik."
          help="Tahun berdiri, cerita singkat, dan pesan pemilik akan tampil di bagian Sejarah & Pemilik di beranda."
          icon="quote"
        >
          <div className="space-y-5">
            <FormField
              label="Tahun berdiri"
              name="establishedYear"
              type="number"
              min={1900}
              max={2100}
              value={form.establishedYear}
              onChange={(e) => update("establishedYear", e.target.value)}
              placeholder="1994"
              hint="Ditampilkan sebagai tahun awal perjalanan usaha"
            />
            <FormTextareaField
              label="Cerita / sejarah usaha"
              name="historyText"
              rows={5}
              value={form.historyText}
              onChange={(e) => update("historyText", e.target.value)}
              placeholder="Ceritakan perjalanan usaha Anda..."
              hint="Boleh dibuat beberapa paragraf. Detail yang jujur lebih meyakinkan."
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                label="Nama pemilik"
                name="ownerName"
                value={form.ownerName}
                onChange={(e) => update("ownerName", e.target.value)}
                hint="Nama yang tampil di kartu sambutan"
              />
              <FormField
                label="Jabatan pemilik"
                name="ownerTitle"
                value={form.ownerTitle}
                onChange={(e) => update("ownerTitle", e.target.value)}
                placeholder="Pendiri & Pemilik"
                hint="Contoh: Pendiri & Pemilik"
              />
            </div>
            <FormTextareaField
              label="Pesan pemilik"
              name="ownerMessage"
              rows={4}
              value={form.ownerMessage}
              onChange={(e) => update("ownerMessage", e.target.value)}
              placeholder="Sambutan singkat dari pemilik..."
              hint="Tulis seolah berbicara langsung kepada calon pelanggan."
            />
            <ImageUploadField
              previewUrl={getMediaUrl(ownerPhotoUrl)}
              description="Foto pemilik tampil di kartu sambutan beranda dan halaman Tentang Kami."
              help="Gunakan foto wajah yang jelas dengan pencahayaan cukup. Format JPG/PNG/WebP."
              onUpload={handlePhotoUpload}
            />
          </div>
        </AdminSectionCard>

        <AdminSectionCard
          title="Kontak & tautan sosial"
          description="Nomor WhatsApp dan tautan sosial yang bisa diklik pengunjung."
          help="Kosongkan tautan yang belum dipakai — ikonnya otomatis disembunyikan. Untuk WhatsApp, gunakan kode negara tanpa tanda +."
          icon="whatsapp"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Nomor WhatsApp"
              name="whatsappNumber"
              value={form.whatsappNumber}
              onChange={(e) => update("whatsappNumber", e.target.value)}
              placeholder="628xxxxxxxxxx"
              hint="Contoh: 6281234567890 (tanpa + dan spasi)"
            />
            <FormField
              label="Google Maps URL"
              name="mapsUrl"
              value={form.mapsUrl}
              onChange={(e) => update("mapsUrl", e.target.value)}
              placeholder="https://maps.google.com/..."
              hint="Tempel tautan lokasi dari Google Maps"
            />
            <FormField
              label="Instagram URL"
              name="instagramUrl"
              value={form.instagramUrl}
              onChange={(e) => update("instagramUrl", e.target.value)}
              placeholder="https://instagram.com/..."
              hint="Tautan profil Instagram lengkap"
            />
            <FormField
              label="Facebook URL"
              name="facebookUrl"
              value={form.facebookUrl}
              onChange={(e) => update("facebookUrl", e.target.value)}
              placeholder="https://facebook.com/..."
              hint="Tautan halaman Facebook lengkap"
            />
            <FormField
              label="TikTok URL"
              name="tiktokUrl"
              value={form.tiktokUrl}
              onChange={(e) => update("tiktokUrl", e.target.value)}
              placeholder="https://tiktok.com/@..."
              hint="Tautan profil TikTok lengkap"
            />
            <FormField
              label="Linktree URL"
              name="linktreeUrl"
              value={form.linktreeUrl}
              onChange={(e) => update("linktreeUrl", e.target.value)}
              placeholder="https://linktr.ee/..."
              hint="Jika memakai Linktree untuk semua tautan"
            />
            <FormField
              label="Website URL"
              name="websiteUrl"
              value={form.websiteUrl}
              onChange={(e) => update("websiteUrl", e.target.value)}
              placeholder="https://..."
              hint="Opsional — isi jika punya website lain"
            />
          </div>
        </AdminSectionCard>

        <div className="sticky bottom-3 z-20 flex items-center justify-between gap-3 rounded-2xl border border-hairline bg-white/95 px-4 py-3 shadow-soft-lg backdrop-blur">
          <p className="hidden font-body text-body-sm text-ink-variant sm:block">
            Pastikan data sudah benar sebelum menyimpan.
          </p>
          <Button type="submit" loading={saving} className="w-full sm:w-auto">
            <Icon name="check" size={16} />
            Simpan perubahan
          </Button>
        </div>
      </form>
    </div>
  );
}

