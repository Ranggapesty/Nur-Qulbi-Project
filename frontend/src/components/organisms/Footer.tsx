import { SITE } from "@/lib/constants";

function formatPhone(raw: string): string {
  const m = raw.match(/^62(\d{3})(\d{4})(\d{4})$/);
  return m ? `0${m[1]}-${m[2]}-${m[3]}` : raw;
}

/**
 * Footer 3 varian (referensi stitch):
 * - mobile: nama + telepon saja, tanpa border, stacked
 * - tablet: 1 baris nama ↔ telepon, ada border
 * - laptop: nama+alamat ↔ telepon+copyright
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 w-full bg-mint border-t-0 md:border-t border-outline-variant/40">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-gutter-lg lg:px-gutter-xl py-gutter-lg lg:py-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-xs md:gap-gutter-md lg:gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-headline text-title-md text-brand-600">{SITE.name}</span>
          <span className="hidden lg:block font-body text-body-sm text-ink-variant">
            {SITE.address} • Buka Senin–Sabtu 08.00 – 17.00 WIB
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-lg">
          <span className="font-mono text-mono-sm text-ink">
            Info Katalog: {formatPhone(SITE.whatsappNumber)}
          </span>
          <span className="hidden lg:block font-body text-body-sm text-ink-variant">
            © {year} {SITE.name}
          </span>
        </div>
      </div>
    </footer>
  );
}
