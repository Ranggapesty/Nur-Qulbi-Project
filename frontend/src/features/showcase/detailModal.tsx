"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { Product } from "@/types/database";

interface DetailModalContextValue {
  product: Product | null;
  open: (product: Product) => void;
  close: () => void;
}

const DetailModalContext = createContext<DetailModalContextValue | null>(null);

export function DetailModalProvider({ children }: { children: ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null);

  return (
    <DetailModalContext.Provider
      value={{
        product,
        open: (p) => setProduct(p),
        close: () => setProduct(null),
      }}
    >
      {children}
    </DetailModalContext.Provider>
  );
}

export function useDetailModal(): DetailModalContextValue {
  const ctx = useContext(DetailModalContext);
  if (!ctx) throw new Error("useDetailModal must be used within DetailModalProvider");
  return ctx;
}
