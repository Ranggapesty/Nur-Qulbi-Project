import { ReactNode } from "react";
import { Navbar } from "@/components/organisms/Navbar";
import { Footer } from "@/components/organisms/Footer";
import { FloatingWhatsApp } from "@/components/organisms/FloatingWhatsApp";
import { CatalogUpdateNotice } from "@/components/organisms/CatalogUpdateNotice";
import { SITE } from "@/lib/constants";
import { Content } from "@/types/database";

export function PublicLayout({
  children,
  content,
  contentError,
}: {
  children: ReactNode;
  content: Content | null;
  contentError: string | null;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <CatalogUpdateNotice />
      <Navbar />
      <main className="relative flex-1 overflow-x-clip">{children}</main>
      <Footer content={content} contentError={contentError} />
      <FloatingWhatsApp
        businessName={content?.businessName ?? SITE.name}
        whatsappNumber={content?.whatsappNumber ?? null}
      />
    </div>
  );
}
