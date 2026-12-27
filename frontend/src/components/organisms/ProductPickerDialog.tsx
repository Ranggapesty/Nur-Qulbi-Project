"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { Modal } from "@/components/fragments/Modal";
import { FoodIllustration } from "@/components/molecules/FoodIllustration";
import { StatusAlert } from "@/components/molecules/StatusAlert";
import {
  PRODUCT_CATEGORIES,
  PUBLIC_PRODUCT_CATEGORY_VALUES,
} from "@/lib/constants";
import {
  cn,
  getMediaUrl,
  getProductOrderUnit,
} from "@/lib/utils";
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

  useEffect(() => {
    if (!open) return;
    setSearch("");
    setActiveCategory("all");
  }, [open]);

  const availableProducts = useMemo(
    () =>
      products.filter((product) =>
        PUBLIC_PRODUCT_CATEGORY_VALUES.some(
          (category) => category === product.category
        )
      ),
    [products]
  );

  const categories = useMemo(
    () => [
      { value: "all", label: "Semua", count: availableProducts.length },
      ...PRODUCT_CATEGORIES.map((category) => ({
        value: category.value,
        label: category.label,
        count: availableProducts.filter(
          (product) => product.category === category.value
        ).length,
      })),
    ],
    [availableProducts]
  );

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return availableProducts.filter((product) => {
      const matchesCategory =
        activeCategory === "all" || product.category === activeCategory;
      const matchesSearch =
        !keyword ||
        product.name.toLowerCase().includes(keyword) ||
        (product.description ?? "").toLowerCase().includes(keyword);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, availableProducts, search]);

  const groups = useMemo(() => {
    const map = new Map<string, Product[]>();
    for (const product of filteredProducts) {
      const key = product.category ?? "";
      const group = map.get(key) ?? [];
      group.push(product);
      map.set(key, group);
    }
    return [...map.entries()].sort(([a], [b]) => {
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

  function stepQuantity(productId: string, delta: number) {
    const current = normalizeQuantity(quantityByProduct[productId] ?? "1");
    setQuantity(productId, String(Math.max(1, current + delta)));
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
      shadowClassName="shadow-ambient-emerald"
      paddingClassName="p-4 sm:p-6"
      scrollable={false}
    >
      <div className="shrink-0">
        <p className="mb-3 font-body text-body-sm leading-5 text-ink-variant">
          Pilih satu atau beberapa menu dari katalog. Menu yang dipilih akan
          diteruskan ke formulir peminat.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="-mx-1 flex shrink-0 gap-2 overflow-x-auto px-1 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
            role="group"
            aria-label="Filter kategori menu"
          >
            {categories.map((category) => {
              const active = activeCategory === category.value;
              return (
                <button
                  key={category.value}
                  type="button"
                  onClick={() => setActiveCategory(category.value)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-label text-label-sm uppercase transition-all duration-300 active:scale-95",
                    active
                      ? "border-brand-600 bg-brand-600 text-white shadow-soft"
                      : "border-hairline bg-white text-ink-variant hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
                  )}
                >
                  {category.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none tabular-nums",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-warmstone text-ink-variant"
                    )}
                  >
                    {category.count}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="relative block w-full sm:max-w-60">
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
              className="w-full rounded-full border border-hairline bg-canvas py-2 pl-9 pr-3 font-body text-body-sm text-ink transition-colors focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
          </label>
        </div>
      </div>

      <div className="mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain pr-1">
        {loading && (
          <div className="space-y-2 py-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="skeleton h-20 w-full" />
            ))}
            <p className="pt-2 text-center font-body text-body-sm text-ink-variant">
              Memuat daftar menu...
            </p>
          </div>
        )}
        {!loading && error && <StatusAlert tone="error">{error}</StatusAlert>}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-10 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-600">
              <Icon name="search" size={20} />
            </span>
            <p className="font-body text-body-sm text-ink-variant">
              Menu tidak ditemukan.
            </p>
            {(search || activeCategory !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("all");
                }}
                className="font-label text-label-sm uppercase text-brand-600 hover:underline"
              >
                Reset filter
              </button>
            )}
          </div>
        )}

        {!loading &&
          !error &&
          groups.map(([categoryValue, items]) => (
            <section
              key={categoryValue || "lainnya"}
              aria-label={`Kategori ${categoryLabel(categoryValue)}`}
            >
              <h3 className="flex items-center gap-2 font-label text-label-sm uppercase tracking-wide text-brand-600">
                {categoryLabel(categoryValue)}
                <span className="h-px flex-1 bg-hairline" />
                <span className="text-ink-variant">{items.length}</span>
              </h3>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {items.map((product) => {
                  const unit = getProductOrderUnit(product.category);
                  const alreadyAdded = cartQuantityById.has(product.id);
                  const selectedQty = cartQuantityById.get(product.id);
                  const imageUrl = getMediaUrl(product.imageUrl);
                  const qtyValue = quantityByProduct[product.id] ?? "1";
                  return (
                    <li
                      key={product.id}
                      className={cn(
                        "group grid grid-cols-[3.75rem_minmax(0,1fr)] gap-3 rounded-2xl border p-3 transition-all duration-300 ease-surface-enter sm:grid-cols-[4.5rem_minmax(0,1fr)]",
                        alreadyAdded
                          ? "border-brand-300 bg-brand-50/60 shadow-soft"
                          : "border-hairline bg-white hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-soft"
                      )}
                    >
                      <div
                        aria-hidden="true"
                        className="h-[3.75rem] w-[3.75rem] overflow-hidden rounded-xl bg-mint sm:h-[4.5rem] sm:w-[4.5rem]"
                      >
                        {imageUrl ? (
                          <ResponsiveImage
                            src={imageUrl}
                            mediaPath={product.imageUrl}
                            sizes="(min-width: 640px) 72px, 60px"
                            alt=""
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <FoodIllustration
                            variant={
                              product.category === "snack" ? "snack" : "boxed-meal"
                            }
                            className="h-full w-full"
                          />
                        )}
                      </div>
                      <div className="flex min-w-0 flex-col gap-2">
                        <div className="min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <p className="break-words font-body text-body-md font-semibold text-ink">
                              {product.name}
                            </p>
                            {alreadyAdded && (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-600 px-2 py-0.5 font-label text-[10px] uppercase text-white">
                                <Icon name="check" size={11} />
                                {selectedQty} {unit}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-body-sm text-ink-variant">
                            <span>{categoryLabel(product.category)}</span>
                            {product.minOrder != null && (
                              <>
                                <span aria-hidden>·</span>
                                <span>
                                  Min. {product.minOrder} {unit}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="inline-flex items-center rounded-full border border-hairline bg-white p-0.5">
                            <button
                              type="button"
                              onClick={() => stepQuantity(product.id, -1)}
                              aria-label={`Kurangi jumlah ${product.name}`}
                              className="grid h-7 w-7 place-items-center rounded-full text-ink-variant transition-colors hover:bg-brand-50 hover:text-brand-700"
                            >
                              −
                            </button>
                            <label className="sr-only" htmlFor={`qty-${product.id}`}>
                              Jumlah {product.name}
                            </label>
                            <input
                              id={`qty-${product.id}`}
                              type="number"
                              inputMode="numeric"
                              min={1}
                              step={1}
                              value={qtyValue}
                              onChange={(event) =>
                                setQuantity(product.id, event.target.value)
                              }
                              className="w-12 border-0 bg-transparent text-center font-mono text-mono-sm text-ink focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            />
                            <button
                              type="button"
                              onClick={() => stepQuantity(product.id, 1)}
                              aria-label={`Tambah jumlah ${product.name}`}
                              className="grid h-7 w-7 place-items-center rounded-full text-ink-variant transition-colors hover:bg-brand-50 hover:text-brand-700"
                            >
                              +
                            </button>
                          </div>
                          <span className="shrink-0 font-body text-body-sm text-ink-variant">
                            {unit}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdd(product)}
                            className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-600 px-3 py-2 font-label text-label-sm uppercase text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-soft active:scale-95"
                          >
                            <Icon
                              name={alreadyAdded ? "plus" : "check"}
                              size={14}
                            />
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
        <div className="mt-4 max-h-28 shrink-0 overflow-y-auto overscroll-contain rounded-2xl border border-brand-100 bg-brand-50/60 p-3 sm:max-h-36">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-label text-label-sm uppercase text-brand-800">
              Menu dipilih
            </h3>
            <span className="rounded-full bg-white px-2 py-0.5 font-label text-[10px] uppercase text-brand-700 shadow-sm">
              {cart.length} menu
            </span>
          </div>
          <ul className="mt-2 space-y-1.5">
            {cart.map((item) => (
              <li
                key={item.productId}
                className="flex items-center gap-2 rounded-lg bg-white/80 px-2 py-1.5 font-body text-body-sm text-ink"
              >
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeQuantity(item.productId, item.quantity - 1)
                  }
                  aria-label={`Kurangi jumlah ${item.name}`}
                  className="grid h-6 w-6 place-items-center rounded-full border border-hairline text-ink-variant transition-colors hover:border-brand-300 hover:text-brand-700"
                >
                  −
                </button>
                <span className="w-14 text-center font-mono text-mono-sm tabular-nums">
                  {item.quantity} {item.unit}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeQuantity(item.productId, item.quantity + 1)
                  }
                  aria-label={`Tambah jumlah ${item.name}`}
                  className="grid h-6 w-6 place-items-center rounded-full border border-hairline text-ink-variant transition-colors hover:border-brand-300 hover:text-brand-700"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.productId)}
                  aria-label={`Hapus ${item.name}`}
                  className="grid h-6 w-6 place-items-center rounded-full text-ink-variant transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <Icon name="trash" size={13} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 flex shrink-0 flex-row flex-wrap justify-end gap-2 border-t border-hairline pt-3">
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-outline-variant bg-white px-5 py-2.5 font-label text-label-sm uppercase text-ink-variant transition hover:border-ink/30 hover:text-ink"
        >
          Tutup
        </button>
        <button
          type="button"
          onClick={onDone}
          disabled={cart.length === 0}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-5 py-2.5 font-label text-label-sm uppercase text-white shadow-[0_10px_24px_-12px_rgba(0,112,74,.7)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-lift disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          <Icon name="check" size={15} />
          Simpan menu ({cart.length})
        </button>
      </div>
    </Modal>
  );
}
