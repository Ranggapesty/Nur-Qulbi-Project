import Link from "next/link";
import { Content } from "@/types/database";
import { SITE } from "@/lib/constants";
import { getExternalUrl, getWhatsAppUrl } from "@/lib/utils";

export function Footer({
  content,
  contentError,
}: {
  content: Content | null;
  contentError: string | null;
}) {
  const year = new Date().getFullYear();
  const whatsappUrl = getWhatsAppUrl(content?.whatsappNumber);
  const socialLinks = [
    { label: "Instagram", url: getExternalUrl(content?.instagramUrl) },
    { label: "TikTok", url: getExternalUrl(content?.tiktokUrl) },
    { label: "Linktree", url: getExternalUrl(content?.linktreeUrl) },
  ].filter((link) => link.url);

  return (
    <footer className="relative z-10 w-full bg-mint border-t-0 md:border-t border-outline-variant/40">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg lg:px-gutter-xl py-gutter-lg lg:py-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-xs md:gap-gutter-md lg:gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-headline text-title-md text-brand-600">
            {content?.businessName ?? SITE.name}
          </span>
          {content?.address && (
            <span className="font-body text-body-sm text-ink-variant">{content.address}</span>
          )}
          {content?.operatingHours && (
            <span className="font-body text-body-sm text-ink-variant">
              Jam operasional: {content.operatingHours}
            </span>
          )}
        </div>
        <div className="flex flex-col items-start gap-gutter-sm md:items-end">
          {whatsappUrl ? (
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-mono text-mono-sm text-ink hover:text-brand-600">
              WhatsApp: {content?.whatsappNumber}
            </a>
          ) : (
            <Link href="/contact" className="font-body text-body-sm text-ink hover:text-brand-600">
              Hubungi kami
            </Link>
          )}
          {socialLinks.length > 0 && (
            <nav aria-label="Media sosial" className="flex flex-wrap gap-gutter-md">
              {socialLinks.map((link) =>
                link.url ? (
                  <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer" className="font-label text-label-sm text-ink-variant hover:text-brand-600">
                    {link.label}
                  </a>
                ) : null
              )}
            </nav>
          )}
          {contentError && (
            <p role="status" className="max-w-sm text-right font-body text-body-sm text-ink-variant">
              Informasi usaha sedang tidak tersedia.
            </p>
          )}
          <span className="font-body text-body-sm text-ink-variant">
            © {year} {content?.businessName ?? SITE.name}
          </span>
        </div>
      </div>
    </footer>
  );
}
