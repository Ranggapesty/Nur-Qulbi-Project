"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/atoms/Button";
import { Text } from "@/components/atoms/Text";
import { Icon } from "@/components/atoms/Icon";
import { ProductOrderDialog } from "@/components/organisms/ProductOrderDialog";
import { Product } from "@/types/database";

export function ProductDetailActions({ product }: { product: Product }) {
  const [orderOpen, setOrderOpen] = useState(false);

  return (
    <div className="mt-6">
      <Button
        size="lg"
        onClick={() => setOrderOpen(true)}
        className="group relative w-full overflow-hidden bg-gradient-to-r from-brand-600 to-brand-700 py-3.5 shadow-[0_16px_32px_-16px_rgba(0,112,74,.8)] transition-all duration-300 hover:-translate-y-0.5 hover:from-brand-700 hover:to-brand-800 hover:shadow-[0_20px_38px_-16px_rgba(0,112,74,.85)] active:scale-[.99]"
      >
        <span className="shine-layer" aria-hidden />
        <Icon name="whatsapp" size={19} />
        Pesan via WhatsApp
        <Icon
          name="arrow-right"
          size={16}
          className="transition-transform duration-300 group-hover:translate-x-0.5"
        />
      </Button>

      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <Link
          href="/products"
          className="focus-ring inline-flex items-center justify-center gap-1.5 rounded-full border border-hairline bg-white px-3 py-2.5 font-label text-label-sm uppercase text-ink-variant transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
        >
          <Icon name="restaurant" size={14} />
          Menu lain
        </Link>
        <Link
          href="/#peminat"
          className="focus-ring inline-flex items-center justify-center gap-1.5 rounded-full border border-hairline bg-white px-3 py-2.5 font-label text-label-sm uppercase text-ink-variant transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
        >
          <Icon name="sparkles" size={14} />
          Formulir acara
        </Link>
      </div>

      <Text variant="small" className="mt-3 text-center">
        Pilih jumlah pesanan, lalu lanjutkan langsung ke WhatsApp. Tidak ada
        checkout di website.
      </Text>
      {orderOpen && (
        <ProductOrderDialog
          product={product}
          onClose={() => setOrderOpen(false)}
        />
      )}
    </div>
  );
}
