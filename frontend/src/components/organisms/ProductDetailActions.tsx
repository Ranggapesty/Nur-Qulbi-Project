"use client";

import { useState } from "react";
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
        className="w-full justify-center py-3.5"
      >
        <Icon name="whatsapp" size={18} />
        Pesan via WhatsApp
      </Button>
      <Text variant="small" className="mt-2.5 text-center">
        Pilih jumlah pesanan, lalu lanjutkan langsung ke WhatsApp. Tidak ada checkout di website.
      </Text>
      {orderOpen && (
        <ProductOrderDialog product={product} onClose={() => setOrderOpen(false)} />
      )}
    </div>
  );
}
