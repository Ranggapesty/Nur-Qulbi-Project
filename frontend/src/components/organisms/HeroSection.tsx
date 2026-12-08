import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";

export function HeroSection() {
  return (
    <section className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-start gap-gutter-lg px-gutter-md md:px-gutter-lg lg:px-gutter-xl pt-gutter-sm md:pt-gutter-md pb-20 md:pb-16 lg:pb-24 md:grid-cols-12">
      {/* Left: Highlight Badge + Modern Trust Pills (md+) */}
      <div className="hidden md:flex md:col-span-4 flex-col items-start gap-gutter-sm">
        <div className="flex flex-col items-start gap-gutter-xs">
          <span className="font-label text-label-sm uppercase text-ink tracking-widest">
            NUR&apos;QULBI
          </span>
          <div className="flex items-center gap-gutter-xs">
            <Icon name="star" size={18} className="text-gold" />
            <span className="font-headline text-title-md uppercase text-ink tracking-wider">
              MENU FAVORIT
            </span>
          </div>
          <Link
            href="/products"
            className="font-label text-label-sm uppercase text-ink-variant underline underline-offset-4 hover:text-brand-600 transition-colors duration-state-change"
          >
            LIHAT KATALOG
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-warmstone/90 border border-outline-variant/50 px-gutter-sm py-1 font-label text-label-sm text-ink shadow-sm">
            <Icon name="verified" size={16} className="text-brand-600" />
            Halal MUI
          </span>
          <span className="hidden lg:inline-flex items-center gap-1 rounded-full bg-warmstone/90 border border-outline-variant/50 px-gutter-sm py-1 font-label text-label-sm text-ink shadow-sm">
            <Icon name="star" size={16} className="text-gold" />
            4.9 (500+ Acara)
          </span>
        </div>
      </div>

      {/* Right: Headline + Subcopy + CTA */}
      <div className="md:col-span-8 flex flex-col items-start md:items-end text-left md:text-right gap-gutter-md">
        <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-brand-600 text-balance font-extrabold">
          Hidangan terbaik
          <br className="hidden sm:inline" /> untuk acaramu
        </h1>
        <p className="font-body text-body-md text-ink-variant max-w-md text-pretty">
          Sajian catering, nasi kotak, snack, dan kue kering khas Nur&apos;Qulbi yang diracik
          segar untuk berbagai momen spesial di Semarang sejak 1994.
        </p>

        {/* Mobile: CTA + star label sejajar; md+: CTA dengan panah */}
        <div className="flex w-full items-center justify-between gap-gutter-sm pt-gutter-xs md:w-auto md:justify-end">
          <a
            href="#paket"
            className="inline-flex items-center gap-gutter-xs rounded-full bg-brand-600 text-white px-gutter-md md:px-gutter-lg py-gutter-xs md:py-gutter-sm font-label text-label-sm uppercase shadow-md hover:bg-brand-700 transition-all duration-state-change"
          >
            JELAJAHI MENU
            <Icon name="arrow-down" size={16} className="hidden md:inline-block" />
          </a>
          <span className="flex items-center gap-gutter-xs md:hidden">
            <Icon name="star" size={16} className="text-gold" />
            <span className="font-label text-label-sm uppercase text-ink">MENU FAVORIT</span>
          </span>
        </div>
      </div>
    </section>
  );
}
