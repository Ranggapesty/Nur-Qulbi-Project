"use client";

import { type ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { FormField, FormTextareaField } from "@/components/molecules/FormField";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Icon } from "@/components/atoms/Icon";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { compressImageFile, formatFileSize, IMAGE_ACCEPT_ATTRIBUTE, validateImageFileType } from "@/lib/imageUpload";
import {
  applyPhotoAdjustments,
  DEFAULT_PRODUCT_PHOTO_PRESET,
  FOOD_PHOTO_FILTER_PRESETS,
  getPresetValues,
  hasAdjustments,
  type FoodPhotoFilterPreset,
  type PhotoAdjustments,
} from "@/lib/imageFilters";
import { formatRupiahInput, getMediaUrl, parseRupiahInput } from "@/lib/utils";
import { Product } from "@/types/database";

export interface ProductFormProps {
  initial?: Product;
  submitting?: boolean;
  onSubmit: (data: ProductFormData) => void;
  onCancel?: () => void;
}

export interface ProductFormData {
  name: string;
  category: string;
  price: string;
  description: string;
  minOrder: string;
  calories: string;
  sortOrder: string;
  isPublished: boolean;
  image?: File;
}

export function ProductForm({ initial, submitting, onSubmit, onCancel }: ProductFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? "catering");
  const [price, setPrice] = useState(formatRupiahInput(initial?.price));
  const [description, setDescription] = useState(initial?.description ?? "");
  const [minOrder, setMinOrder] = useState(initial?.minOrder != null ? String(initial.minOrder) : "");
  const [calories, setCalories] = useState(initial?.calories != null ? String(initial.calories) : "");
  const [sortOrder, setSortOrder] = useState(String(initial?.sortOrder ?? 0));
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? true);
  const [image, setImage] = useState<File | undefined>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [filterPreset, setFilterPreset] = useState<FoodPhotoFilterPreset>(DEFAULT_PRODUCT_PHOTO_PRESET);
  const [adjustments, setAdjustments] = useState<PhotoAdjustments>(getPresetValues(DEFAULT_PRODUCT_PHOTO_PRESET));
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [imageProcessing, setImageProcessing] = useState(false);
  const [imageNotice, setImageNotice] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    previewUrlRef.current = previewUrl;
  }, [previewUrl]);

  useEffect(() => {
    if (!image) {
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      return;
    }

    let cancelled = false;
    setPreviewLoading(true);

    const timer = window.setTimeout(async () => {
      try {
        const adjusted = await applyPhotoAdjustments(image, adjustments);
        if (cancelled) return;
        const objectUrl = URL.createObjectURL(adjusted);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return objectUrl;
        });
      } catch {
        if (cancelled) return;
        // Fallback: show original image if canvas processing fails.
        const objectUrl = URL.createObjectURL(image);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return objectUrl;
        });
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [image, adjustments]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Nama produk wajib diisi";
    if (price && !parseRupiahInput(price)) next.price = "Harga harus berupa angka yang valid";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0];
    if (!selected) {
      setImage(undefined);
      setImageNotice(null);
      setErrors((prev) => ({ ...prev, image: "" }));
      return;
    }

    const typeError = validateImageFileType(selected);
    if (typeError) {
      setImage(undefined);
      setImageNotice(null);
      setErrors((prev) => ({ ...prev, image: typeError }));
      event.currentTarget.value = "";
      return;
    }

    setImageProcessing(true);
    setErrors((prev) => ({ ...prev, image: "" }));
    setImageNotice(null);
    try {
      const result = await compressImageFile(selected);
      setImage(result.file);
      setImageNotice(
        result.compressed
          ? `Gambar dikompres otomatis agar siap upload (${formatFileSize(selected.size)} → ${formatFileSize(result.file.size)}).`
          : null,
      );
    } catch (err) {
      setImage(undefined);
      setImageNotice(null);
      setErrors((prev) => ({
        ...prev,
        image: err instanceof Error ? err.message : "Gagal memproses gambar.",
      }));
      event.currentTarget.value = "";
    } finally {
      setImageProcessing(false);
    }
  }

  function handlePresetChange(value: FoodPhotoFilterPreset) {
    setFilterPreset(value);
    if (value !== "custom") {
      setAdjustments(getPresetValues(value));
    }
  }

  function updateAdjustment<K extends keyof PhotoAdjustments>(key: K, value: number) {
    setAdjustments((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    let imageToUpload = image;
    if (image && hasAdjustments(adjustments)) {
      try {
        imageToUpload = await applyPhotoAdjustments(image, adjustments);
      } catch {
        // Fallback to original file if processing fails.
        imageToUpload = image;
      }
    }

    onSubmit({
      name: name.trim(),
      category,
      price: parseRupiahInput(price),
      description: description.trim(),
      minOrder: minOrder.trim(),
      calories: calories.trim(),
      sortOrder: sortOrder.trim(),
      isPublished,
      image: imageToUpload,
    });
  }

  const currentImageUrl = getMediaUrl(initial?.imageUrl);
  const selectedPreset = FOOD_PHOTO_FILTER_PRESETS.find((item) => item.value === filterPreset);

  return (
    <form onSubmit={handleSubmit} className="space-y-5 card-3d-stone rounded-xl bg-warmstone p-6">
      <FormField
        label="Nama produk"
        name="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        required
        placeholder="Contoh: Paket Nasi Kotak"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="category"
            className="block font-label text-label-sm uppercase text-ink-variant"
          >
            Kategori
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-10 w-full rounded-sm border border-outline-variant bg-white px-3 font-body text-body-md text-ink focus:border-brand-600 focus:outline-none focus:ring-0"
          >
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <FormField
          label="Harga (Rp)"
          name="price"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={price}
          onChange={(e) => setPrice(formatRupiahInput(e.target.value))}
          error={errors.price}
          placeholder="25.000"
          hint="Kosongkan jika ingin menampilkan 'Hubungi kami'"
        />
      </div>

      <FormTextareaField
        label="Deskripsi"
        name="description"
        rows={4}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Tuliskan deskripsi singkat produk..."
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="Minimal Pesanan (porsi/box/paket)"
          name="minOrder"
          type="number"
          min={0}
          value={minOrder}
          onChange={(e) => setMinOrder(e.target.value)}
          placeholder="20"
          hint="Satuan mengikuti kategori produk dan tampil di katalog publik"
        />
        <FormField
          label="Kalori (kkal)"
          name="calories"
          type="number"
          min={0}
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
          placeholder="680"
          hint="Perkiraan kalori per porsi"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="Urutan Tampil"
          name="sortOrder"
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          hint="Angka lebih kecil tampil lebih dulu"
        />

        <div className="space-y-1.5">
          <label
            htmlFor="image"
            className="block font-label text-label-sm uppercase text-ink-variant"
          >
            Foto Produk
          </label>
          <input
            id="image"
            type="file"
            accept={IMAGE_ACCEPT_ATTRIBUTE}
            onChange={handleImageChange}
            className="block w-full font-body text-body-sm text-ink-variant file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:font-label file:text-label-sm file:uppercase file:text-brand-600 hover:file:bg-mint"
          />
          {imageProcessing && <p className="text-body-sm text-brand-700">Memproses gambar...</p>}
          {errors.image && <p className="text-body-sm text-red-700">{errors.image}</p>}
          {imageNotice && <p className="text-body-sm text-emerald-700">{imageNotice}</p>}
          {initial?.imageUrl && !image && (
            <Text variant="caption">Foto saat ini tetap dipakai jika Anda tidak mengunggah foto baru.</Text>
          )}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-outline-variant/50 bg-white/70 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-label text-label-sm uppercase text-ink-variant">Filter Foto Makanan</p>
            <p className="mt-1 font-body text-body-sm text-ink-variant">
              Foto yang diunggah akan disesuaikan otomatis sebelum disimpan dan ditampilkan di website.
            </p>
          </div>
          {image && hasAdjustments(adjustments) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 font-label text-[11px] uppercase text-brand-700">
              <Icon name="sparkles" size={12} />
              Filter aktif
            </span>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="photo-filter" className="block font-label text-label-sm uppercase text-ink-variant">
              Preset
            </label>
            <select
              id="photo-filter"
              value={filterPreset}
              onChange={(e) => handlePresetChange(e.target.value as FoodPhotoFilterPreset)}
              className="h-10 w-full rounded-sm border border-outline-variant bg-white px-3 font-body text-body-md text-ink focus:border-brand-600 focus:outline-none focus:ring-0"
            >
              {FOOD_PHOTO_FILTER_PRESETS.map((preset) => (
                <option key={preset.value} value={preset.value}>
                  {preset.label}
                </option>
              ))}
            </select>
            {selectedPreset && (
              <p className="font-body text-body-sm text-ink-variant">{selectedPreset.description}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <p className="block font-label text-label-sm uppercase text-ink-variant">Pratinjau</p>
            <div className="flex items-start gap-3">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-hairline bg-mint">
                {previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previewUrl} alt="Pratinjau foto produk" className="h-full w-full object-cover" />
                ) : currentImageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={currentImageUrl} alt={initial?.name ?? "Foto produk saat ini"} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-brand-400">
                    <Icon name="image" size={22} />
                  </div>
                )}
              </div>
              <div className="min-w-0 font-body text-body-sm text-ink-variant">
                {image ? (
                  <>
                    <p className="font-medium text-ink">{previewLoading ? "Memproses pratinjau..." : "Pratinjau hasil filter"}</p>
                    <p className="mt-1">Filter diterapkan saat Anda menyimpan produk.</p>
                  </>
                ) : (
                  <>
                    <p className="font-medium text-ink">Belum ada foto baru</p>
                    <p className="mt-1">Pilih foto untuk melihat pratinjau filter. Foto lama tetap dipakai jika tidak diganti.</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-5">
          <AdjustmentNumberField
            label="Warmth"
            value={adjustments.warmth}
            min={-100}
            max={100}
            onChange={(v) => { setFilterPreset("custom"); updateAdjustment("warmth", v); }}
          />
          <AdjustmentNumberField
            label="Tint"
            value={adjustments.tint}
            min={-100}
            max={100}
            onChange={(v) => { setFilterPreset("custom"); updateAdjustment("tint", v); }}
          />
          <AdjustmentNumberField
            label="Saturation"
            value={adjustments.saturation}
            min={-100}
            max={100}
            onChange={(v) => { setFilterPreset("custom"); updateAdjustment("saturation", v); }}
          />
          <AdjustmentNumberField
            label="Brilliance"
            value={adjustments.brilliance}
            min={-100}
            max={100}
            onChange={(v) => { setFilterPreset("custom"); updateAdjustment("brilliance", v); }}
          />
          <AdjustmentNumberField
            label="Contrast"
            value={adjustments.contrast}
            min={-100}
            max={100}
            onChange={(v) => { setFilterPreset("custom"); updateAdjustment("contrast", v); }}
          />
        </div>

        <p className="font-body text-body-sm text-ink-variant">
          Rekomendasi: Warmth +20, Tint +4, Saturation +5, Brilliance +15, Contrast +8.
        </p>
      </div>

      <label className="flex items-center gap-2 font-body text-body-md text-ink">
        <input
          type="checkbox"
          checked={isPublished}
          onChange={(e) => setIsPublished(e.target.checked)}
          className="h-4 w-4 rounded border-outline-variant text-brand-600 focus:ring-brand-500"
        />
        Tampilkan di website (publikasikan)
      </label>

      <div className="flex gap-3 border-t border-outline-variant/40 pt-5">
        <Button type="submit" loading={submitting} disabled={imageProcessing}>
          {initial ? "Simpan perubahan" : "Simpan produk"}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Batal
          </Button>
        )}
      </div>
    </form>
  );
}

function AdjustmentNumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="space-y-1">
      <span className="block font-label text-[11px] uppercase text-ink-variant">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const next = Number(e.target.value);
          onChange(Number.isFinite(next) ? next : 0);
        }}
        className="h-9 w-full rounded-sm border border-outline-variant bg-white px-2 font-mono text-mono-sm text-ink focus:border-brand-600 focus:outline-none focus:ring-0"
      />
    </label>
  );
}
