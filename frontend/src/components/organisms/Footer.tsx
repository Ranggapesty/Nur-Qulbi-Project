import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { SocialLinks } from "@/components/molecules/SocialLinks";
import { getSocialLinks } from "@/lib/social";
import { SITE } from "@/lib/constants";
import { getWhatsAppUrl } from "@/lib/utils";
import { Content } from "@/types/database";
import { BrandCrest } from "./Navbar";

const QUICK_LINKS = [
  { href: "/#paket", label: "Menu" },
  { href: "/#sejarah", label: "Sejarah" },
  { href: "/#galeri", label: "Galeri" },
  { href: "/#testimoni", label: "Testimoni" },
  { href: "/#faq", label: "FAQ" },
  { href: "/#peminat", label: "Pesan" },
];

export function Footer({
  content,
  contentError,
}: {
  content: Content | null;
  contentError: string | null;
}) {
  const year = new Date().getFullYear();
  const whatsappUrl = getWhatsAppUrl(content?.whatsappNumber);
  const socialLinks = getSocialLinks(content);

  return (
    <footer className="relative z-10 border-t border-hairline bg-canvas">
      <div className="mx-auto max-w-7xl px-gutter-md py-10 md:px-gutter-lg lg:px-gutter-xl lg:py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.4fr_.8fr_1fr]">
          <div>
            <Link href="/" className="inline-flex min-w-0 items-center gap-2.5">
              <BrandCrest size={40} />
              <div className="min-w-0">
                <p className="font-headline text-title-md font-bold text-balance text-brand-700">
                  {content?.businessName ?? SITE.name}
                </p>
                <p className="font-body text-body-sm text-ink-variant">
                  {content?.tagline ?? SITE.tagline}
                </p>
              </div>
            </Link>

            <div className="mt-4 space-y-1.5">
              {content?.address && (
                <p className="flex items-start gap-2 font-body text-body-sm text-ink-variant">
                  <Icon name="location" size={15} className="mt-0.5 shrink-0 text-brand-500" />
                  {content.address}
                </p>
              )}
              {content?.operatingHours && (
                <p className="flex items-start gap-2 font-body text-body-sm text-ink-variant">
                  <Icon name="restaurant" size={15} className="mt-0.5 shrink-0 text-brand-500" />
                  Jam operasional: {content.operatingHours}
                </p>
              )}
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-mono text-mono-sm text-ink transition-colors hover:text-brand-600"
                >
                  <Icon name="whatsapp" size={15} className="shrink-0 text-brand-500" />
                  {content?.whatsappNumber}
                </a>
              )}
            </div>
          </div>

          <nav aria-label="Navigasi footer">
            <p className="font-label text-label-sm uppercase text-ink">Navigasi</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-1">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-body text-body-sm text-ink-variant transition-colors hover:text-brand-600"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-label text-label-sm uppercase text-ink">
              Terhubung dengan kami
            </p>
            <p className="mt-2 font-body text-body-sm leading-6 text-ink-variant">
              Ikuti cerita, menu baru, dan dokumentasi acara kami.
            </p>
            <SocialLinks links={socialLinks} className="mt-3" />

            {contentError && (
              <p role="status" className="mt-4 font-body text-body-sm text-ink-variant">
                Informasi usaha sedang tidak tersedia.
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-hairline pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-body-sm text-ink-variant">
            &copy; {year} {content?.businessName ?? SITE.name}. Semua hak dilindungi.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/products"
              className="font-body text-body-sm text-ink-variant transition-colors hover:text-brand-600"
            >
              Katalog
            </Link>
            <Link
              href="/contact"
              className="font-body text-body-sm text-ink-variant transition-colors hover:text-brand-600"
            >
              Kontak
            </Link>
            <Link
              href="/dashboard"
              className="font-body text-body-sm text-ink-variant transition-colors hover:text-brand-600"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
