import { ReactNode } from "react";
import { Navbar } from "@/components/organisms/Navbar";
import { Footer } from "@/components/organisms/Footer";
import { FloatingWhatsApp } from "@/components/organisms/FloatingWhatsApp";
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
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <Navbar />
      <main className="relative flex-1">{children}</main>
      <Footer content={content} contentError={contentError} />
      <FloatingWhatsApp
        businessName={content?.businessName ?? SITE.name}
        whatsappNumber={content?.whatsappNumber ?? null}
      />
    </div>
  );
}
