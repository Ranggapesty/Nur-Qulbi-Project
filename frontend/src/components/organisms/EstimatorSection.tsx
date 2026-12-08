"use client";

import { useState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { formatRupiah } from "@/lib/utils";
import { Product } from "@/types/database";
import { useDetailModal } from "@/features/showcase/detailModal";

interface Testimonial {
  quote: string;
  author: string;
}

const testimonials: Testimonial[] = [
  {
    quote:
      "Prasmanan untuk 120 tamu kantor datang tepat waktu, rendangnya empuk dan penataan mejanya rapi sekali.",
    author: "Nadia Pratama — HR PT Sinar Mandiri",
  },
  {
    quote:
      "Tumpeng mini dan snack box-nya favorit keluarga waktu acara syukuran. Porsinya pas dan kemasannya bersih.",
    author: "Budi Santoso — Jakarta Selatan",
  },
];

function recommendProduct(products: Product[], guests: number): Product | null {
  if (products.length === 0) return null;
  const buffet = products.find((p) => p.category === "buffet");
  const boxed = products.find((p) => p.category === "boxed-meal");
  if (guests >= 50 && buffet) return buffet;
  if (boxed) return boxed;
  return products[0];
}

export function EstimatorSection({ products }: { products: Product[] }) {
  const [rate, setRate] = useState(55000);
  const [guests, setGuests] = useState(50);
  const { open } = useDetailModal();

  const total = rate * guests;

  function stepGuests(delta: number) {
    setGuests((g) => Math.max(20, Math.min(500, g + delta)));
  }

  return (
    <section
      aria-label="Simulasi Biaya dan Testimoni"
      className="mt-gutter-xl lg:mt-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch"
    >
      {/* Interactive Event Estimator */}
      <div className="card-3d-stone lg:col-span-7 rounded-xl bg-warmstone p-gutter-lg lg:p-gutter-xl flex flex-col justify-between gap-gutter-md lg:gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-md text-brand-600">
            <span className="md:hidden">Estimasi Biaya Acara</span>
            <span className="hidden md:inline">Simulasi Biaya Acaramu</span>
          </h2>
          <p className="hidden lg:block font-body text-body-sm text-ink-variant">
            Pilih jenis acara dan jumlah tamu untuk melihat perkiraan anggaran instan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="hidden md:block font-label text-label-sm uppercase text-ink-variant">
              Jenis Acara
            </span>
            <select
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="rounded-sm border border-outline-variant bg-white px-gutter-md py-gutter-sm font-body text-body-md text-ink focus:border-brand-600 focus:ring-0"
            >
              <option value={55000}>Prasmanan Kantor (Rp 55rb/org)</option>
              <option value={45000}>Syukuran &amp; Keluarga (Rp 45rb/org)</option>
              <option value={25000}>Rapat &amp; Seminar (Rp 25rb/org)</option>
            </select>
          </label>
          <div className="flex flex-col gap-gutter-xs">
            <span className="hidden md:block font-label text-label-sm uppercase text-ink-variant">
              Jumlah Tamu
            </span>
            <div className="flex items-center justify-between rounded-sm border border-outline-variant bg-white px-gutter-md py-gutter-xs">
              <button
                type="button"
                onClick={() => stepGuests(-10)}
                aria-label="Kurangi 10 tamu"
                className="w-7 h-7 lg:w-8 lg:h-8 rounded-full hover:bg-warmstone text-brand-600 font-headline text-title-md"
              >
                -
              </button>
              <span className="font-mono text-mono-sm lg:text-title-md tabular-nums text-ink">
                {guests} Orang
              </span>
              <button
                type="button"
                onClick={() => stepGuests(10)}
                aria-label="Tambah 10 tamu"
                className="w-7 h-7 lg:w-8 lg:h-8 rounded-full hover:bg-warmstone text-brand-600 font-headline text-title-md"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm lg:pt-gutter-md border-t border-outline-variant/60">
          <div className="flex flex-col">
            <span className="hidden lg:block font-label text-label-sm uppercase text-ink-variant">
              Estimasi Total
            </span>
            <span className="font-display text-headline-md md:text-headline-lg tabular-nums text-brand-600">
              {formatRupiah(total)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              const rec = recommendProduct(products, guests);
              if (rec) open(rec);
            }}
            className="rounded-full bg-brand-600 text-white px-gutter-md lg:px-gutter-xl py-gutter-sm lg:py-gutter-md font-label text-label-sm uppercase hover:bg-brand-700 transition-colors duration-state-change"
          >
            <span className="lg:hidden">DETAIL</span>
            <span className="hidden lg:inline">LIHAT REKOMENDASI</span>
          </button>
        </div>
      </div>

      {/* Client Testimonials — hanya tampil di laptop (referensi) */}
      <div className="hidden lg:flex lg:col-span-5 flex-col gap-gutter-md justify-between">
        {testimonials.map((t) => (
          <article
            key={t.author}
            className="rounded-xl bg-warmstone p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-center"
          >
            <div className="flex items-center gap-gutter-xs text-gold">
              {[0, 1, 2, 3, 4].map((i) => (
                <Icon key={i} name="star" size={18} />
              ))}
            </div>
            <p className="font-body text-body-md text-ink text-pretty">
              &ldquo;{t.quote}&rdquo;
            </p>
            <span className="font-label text-label-sm text-ink-variant">{t.author}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
