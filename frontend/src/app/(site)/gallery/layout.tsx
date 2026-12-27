import { ReactNode } from "react";
import { generateSeo } from "@/lib/seo";
import { SITE } from "@/lib/constants";
import { getPublicGallery } from "@/features/landing/server";

export async function generateMetadata() {
  const { items } = await getPublicGallery();
  const count = items.length;

  return generateSeo({
    title: "Galeri",
    description:
      count > 0
        ? `${count} momen, sajian, dan dokumentasi acara ${SITE.fullName}.`
        : `Dokumentasi produk, sajian, dan acara ${SITE.fullName}.`,
    path: "/gallery",
  });
}

export default function GalleryLayout({ children }: { children: ReactNode }) {
  return children;
}
