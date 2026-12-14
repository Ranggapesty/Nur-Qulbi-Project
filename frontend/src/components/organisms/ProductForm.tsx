"use client";

import { type ChangeEvent, FormEvent, useState } from "react";
import { FormField, FormTextareaField } from "@/components/molecules/FormField";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { IMAGE_ACCEPT_ATTRIBUTE, validateImageFile } from "@/lib/imageUpload";
import { formatRupiahInput, parseRupiahInput } from "@/lib/utils";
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

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Product name is required";
    if (price && !parseRupiahInput(price)) next.price = "Price must be a valid number";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0];
    if (!selected) {
      setImage(undefined);
      setErrors((prev) => ({ ...prev, image: "" }));
      return;
    }

    const error = validateImageFile(selected);
    if (error) {
      setImage(undefined);
      setErrors((prev) => ({ ...prev, image: error }));
      event.currentTarget.value = "";
      return;
    }

    setImage(selected);
    setErrors((prev) => ({ ...prev, image: "" }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: name.trim(),
      category,
      price: parseRupiahInput(price),
      description: description.trim(),
      minOrder: minOrder.trim(),
      calories: calories.trim(),
      sortOrder: sortOrder.trim(),
      isPublished,
      image,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 card-3d-stone rounded-xl bg-warmstone p-6">
      <FormField
        label="Product name"
        name="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
        required
        placeholder="e.g. Paket Nasi Kotak"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="category"
            className="block font-label text-label-sm uppercase text-ink-variant"
          >
            Category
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
          label="Price (IDR)"
          name="price"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={price}
          onChange={(e) => setPrice(formatRupiahInput(e.target.value))}
          error={errors.price}
          placeholder="25.000"
          hint="Leave empty to show 'Contact us'"
        />
      </div>

      <FormTextareaField
        label="Description"
        name="description"
        rows={4}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Short description of the product..."
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="Min. Order (porsi/box/paket)"
          name="minOrder"
          type="number"
          min={0}
          value={minOrder}
          onChange={(e) => setMinOrder(e.target.value)}
          placeholder="20"
          hint="Unit follows the product category and appears on the public catalog"
        />
        <FormField
          label="Kalori (kkal)"
          name="calories"
          type="number"
          min={0}
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
          placeholder="680"
          hint="Estimated calories per portion"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          label="Sort order"
          name="sortOrder"
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          hint="Lower numbers appear first"
        />

        <div className="space-y-1.5">
          <label
            htmlFor="image"
            className="block font-label text-label-sm uppercase text-ink-variant"
          >
            Photo
          </label>
          <input
            id="image"
            type="file"
            accept={IMAGE_ACCEPT_ATTRIBUTE}
            onChange={handleImageChange}
            className="block w-full font-body text-body-sm text-ink-variant file:mr-3 file:rounded-full file:border-0 file:bg-white file:px-4 file:py-2 file:font-label file:text-label-sm file:uppercase file:text-brand-600 hover:file:bg-mint"
          />
          {errors.image && <p className="text-body-sm text-red-700">{errors.image}</p>}
          {initial?.imageUrl && (
            <Text variant="caption">Current image kept unless you upload a new one.</Text>
          )}
        </div>
      </div>

      <label className="flex items-center gap-2 font-body text-body-md text-ink">
        <input
          type="checkbox"
          checked={isPublished}
          onChange={(e) => setIsPublished(e.target.checked)}
          className="h-4 w-4 rounded border-outline-variant text-brand-600 focus:ring-brand-500"
        />
        Published (visible on the website)
      </label>

      <div className="flex gap-3 border-t border-outline-variant/40 pt-5">
        <Button type="submit" loading={submitting}>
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
