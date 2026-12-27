import { ReactNode } from "react";
import { generateSeo } from "@/lib/seo";
import { SITE } from "@/lib/constants";

export const metadata = generateSeo({
  title: "Katalog Produk",
  description: `Pilih menu catering dan snack favorit Anda dari ${SITE.fullName}, lalu pesan langsung melalui WhatsApp.`,
  path: "/products",
});

export default function ProductsLayout({ children }: { children: ReactNode }) {
  return children;
}
