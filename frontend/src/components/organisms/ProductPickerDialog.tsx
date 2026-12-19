"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { Modal } from "@/components/fragments/Modal";
import { FoodIllustration } from "@/components/molecules/FoodIllustration";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { cn, getMediaUrl, getProductOrderUnit } from "@/lib/utils";
import { Product } from "@/types/database";

export interface CartItem {
  productId: string;
  name: string;
  category: string | null;
  unit: string;
  quantity: number;
}

interface ProductPickerDialogProps {
  open: boolean;
  products: Product[];
  loading: boolean;
  error: string | null;
  cart: CartItem[];
  onClose: () => void;
  onAdd: (product: Product, quantity: number) => void;
  onChangeQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onDone: () => void;
}

function categoryLabel(value: string | null): string {
  return (
    PRODUCT_CATEGORIES.find((category) => category.value === value)?.label ??
    value?.replace(/-/g, " ") ??
    "Lainnya"
  );
}

function normalizeQuantity(value: string): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export function ProductPickerDialog({
  open,
  products,
  loading,
  error,
  cart,
  onClose,
  onAdd,
  onChangeQuantity,
  onRemove,
  onDone,
}: ProductPickerDialogProps) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [quantityByProduct, setQuantityByProduct] = useState<Record<string, string>>({});

  const categories = useMemo(() => {
    const present = new Set(products.map((product) => product.category ?? ""));
    return [
      { value: "all", label: "Semua" },
      ...PRODUCT_CATEGORIES.filter((category) => present.has(category.value)),
      ...[...present]
        .filter((value) => value && !PRODUCT_CATEGORIES.some((category) => category.value === value))
        .map((value) => ({ value, label: categoryLabel(value) })),
    ];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = activeCategory === "all" || (product.category ?? "") === activeCategory;
      const matchesSearch = !keyword || product.name.toLowerCase().includes(keyword);
      return matchesCategory && matchesSearch;
    });
  }, [products, search, activeCategory]);

  const groups = useMemo(() => {
    const map = new Map<string, Product[]>();
    for (const product of filteredProducts) {
      const key = product.category ?? "";
      const group = map.get(key) ?? [];
      group.push(product);
      map.set(key, group);
    }
    return [...map.entries()].sort(([a], [b]) => {
      if (a === "") return 1;
      if (b === "") return -1;
      const orderA = PRODUCT_CATEGORIES.findIndex((category) => category.value === a);
      const orderB = PRODUCT_CATEGORIES.findIndex((category) => category.value === b);
      return (orderA < 0 ? 99 : orderA) - (orderB < 0 ? 99 : orderB);
    });
  }, [filteredProducts]);

  const cartQuantityById = useMemo(
    () => new Map(cart.map((item) => [item.productId, item.quantity])),
    [cart]
  );

  function setQuantity(productId: string, value: string) {
    setQuantityByProduct((prev) => ({ ...prev, [productId]: value }));
  }

  function handleAdd(product: Product) {
    const existing = cartQuantityById.get(product.id) ?? 0;
    const requested = normalizeQuantity(quantityByProduct[product.id] ?? "1");
    onAdd(product, existing + requested);
    setQuantity(product.id, "1");
  }

  return (
    <Modal
      open={open}
      title="Pilih menu yang diminati"
      onClose={onClose}
      maxWidthClass="max-w-4xl"
      backdropClassName="bg-transparent"
      shadowClassName="shadow-ambient-emerald"
      paddingClassName="p-4 sm:p-6"
      scrollable={false}
    >
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="-mx-1 flex shrink-0 gap-2 overflow-x-auto px-1 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          role="group"
          aria-label="Filter kategori menu"
        >
          {categories.map((category) => (
            <button
              key={category.value}
              type="button"
              onClick={() => setActiveCategory(category.value)}
              aria-pressed={activeCategory === category.value}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 font-label text-label-sm transition-colors",
                activeCategory === category.value
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-outline-variant text-ink-variant hover:border-brand-600 hover:text-brand-600"
              )}
            >
              {category.label}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:max-w-56">
          <span className="sr-only">Cari menu</span>
          <Icon
            name="search"
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-variant"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari menu..."
            className="w-full rounded-lg border border-outline-variant py-2 pl-9 pr-3 font-body text-body-sm text-ink focus:border-brand-600 focus:outline-none"
          />
        </label>
      </div>

      <div className="mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto pr-1">
        {loading && (
          <p className="py-8 text-center font-body text-body-sm text-ink-variant">
            Memuat daftar menu...
          </p>
        )}
        {!loading && error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 font-body text-body-sm text-red-700">
            {error}
          </p>
        )}
        {!loading && !error && filteredProducts.length === 0 && (
          <p className="py-8 text-center font-body text-body-sm text-ink-variant">
            Menu tidak ditemukan.
          </p>
        )}

        {!loading &&
          !error &&
          groups.map(([categoryValue, items]) => (
            <section key={categoryValue || "lainnya"} aria-label={`Kategori ${categoryLabel(categoryValue)}`}>
              <h3 className="font-label text-label-sm uppercase tracking-wide text-brand-600">
                {categoryLabel(categoryValue)}
              </h3>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {items.map((product) => {
                  const unit = getProductOrderUnit(product.category);
                  const alreadyAdded = cartQuantityById.has(product.id);
                  const imageUrl = getMediaUrl(product.imageUrl);
                  return (
                    <li
                      key={product.id}
                      className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 rounded-xl border border-outline-variant/60 p-3 sm:grid-cols-[4rem_minmax(0,1fr)]"
                    >
                      <div
                        aria-hidden="true"
                        className="h-14 w-14 overflow-hidden rounded-lg bg-mint sm:h-16 sm:w-16"
                      >
                        {imageUrl ? (
                          <ResponsiveImage
                            src={imageUrl}
                            mediaPath={product.imageUrl}
                            sizes="(min-width: 640px) 64px, 56px"
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <FoodIllustration
                            variant={product.category === "snack" ? "snack" : "boxed-meal"}
                            className="h-full w-full"
                          />
                        )}
                      </div>
                      <div className="flex min-w-0 flex-col gap-2">
                        <div className="min-w-0">
                          <p className="break-words font-body text-body-md font-medium text-ink">
                            {product.name}
                          </p>
                          <p className="mt-0.5 break-words font-body text-body-sm text-ink-variant">
                            {categoryLabel(product.category)}
                            {alreadyAdded && (
                              <span className="ml-2 text-brand-600">
                                · {cartQuantityById.get(product.id)} {unit} dipilih
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="sr-only" htmlFor={`qty-${product.id}`}>
                            Jumlah {product.name}
                          </label>
                          <input
                            id={`qty-${product.id}`}
                            type="number"
                            min={1}
                            step={1}
                            value={quantityByProduct[product.id] ?? "1"}
                            onChange={(event) => setQuantity(product.id, event.target.value)}
                            className="w-16 shrink-0 rounded-lg border border-outline-variant px-2 py-2 font-mono text-mono-sm text-ink focus:border-brand-600 focus:outline-none sm:w-20"
                          />
                          <span className="shrink-0 font-body text-body-sm text-ink-variant">{unit}</span>
                          <button
                            type="button"
                            onClick={() => handleAdd(product)}
                            className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-600 px-2.5 py-2 font-label text-label-sm text-white transition hover:bg-brand-700 sm:px-3"
                          >
                            <Icon name="plus" size={14} />
                            {alreadyAdded ? "Tambah" : "Pilih"}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
      </div>

      {cart.length > 0 && (
        <div className="mt-4 max-h-24 shrink-0 overflow-y-auto rounded-xl bg-warmstone/60 p-4 sm:max-h-40">
          <h3 className="font-label text-label-sm uppercase text-ink">Ringkasan pesanan sementara</h3>
          <ul className="mt-2 space-y-2">
            {cart.map((item) => (
              <li key={item.productId} className="flex items-center gap-2 font-body text-body-sm text-ink">
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                <button
                  type="button"
                  onClick={() => onChangeQuantity(item.productId, item.quantity - 1)}
                  aria-label={`Kurangi jumlah ${item.name}`}
                  className="grid h-7 w-7 place-items-center rounded-full border border-outline-variant text-ink-variant hover:text-ink"
                >
                  −
                </button>
                <span className="w-12 text-center font-mono text-mono-sm">
                  {item.quantity} {item.unit}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeQuantity(item.productId, item.quantity + 1)}
                  aria-label={`Tambah jumlah ${item.name}`}
                  className="grid h-7 w-7 place-items-center rounded-full border border-outline-variant text-ink-variant hover:text-ink"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.productId)}
                  aria-label={`Hapus ${item.name}`}
                  className="grid h-7 w-7 place-items-center rounded-full text-ink-variant hover:bg-red-50 hover:text-red-600"
                >
                  <Icon name="trash" size={14} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 flex shrink-0 flex-row flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-outline-variant px-5 py-2.5 font-label text-label-sm text-ink-variant transition hover:text-ink"
        >
          Tutup
        </button>
        <button
          type="button"
          onClick={onDone}
          disabled={cart.length === 0}
          className="rounded-full bg-brand-600 px-5 py-2.5 font-label text-label-sm text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Simpan menu ({cart.length})
        </button>
      </div>
    </Modal>
  );
}
