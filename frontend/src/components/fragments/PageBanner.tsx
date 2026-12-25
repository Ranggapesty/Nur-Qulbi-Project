import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { Reveal } from "@/components/atoms/Reveal";
import { Container } from "./Container";

export interface PageBannerProps {
  title: string;
  description?: string;
  eyebrow?: string;
}

export function PageBanner({
  title,
  description,
  eyebrow = "Nur'Qulbi Catering",
}: PageBannerProps) {
  return (
    <section className="relative overflow-hidden border-b border-hairline bg-canvas">
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-60" />
      <div
        aria-hidden
        className="aurora-blob pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl"
      />
      <div
        aria-hidden
        className="aurora-blob pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-[#F0D8A5]/25 blur-3xl"
        style={{ animationDelay: "-9s" }}
      />
      <Container className="relative py-8 md:py-10 lg:py-12">
        <div className="flex items-center justify-between gap-8">
          <Reveal className="min-w-0 max-w-2xl">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 font-body text-body-sm text-ink-variant"
            >
              <Link
                href="/"
                className="focus-ring rounded-sm transition-colors duration-300 hover:text-brand-700"
              >
                Beranda
              </Link>
              <Icon name="chevron-right" size={13} className="shrink-0 text-outline" />
              <span aria-current="page" className="font-semibold text-brand-700">
                {title}
              </span>
            </nav>

            <span className="mt-5 inline-flex items-center gap-2 label-caps text-brand-600">
              <span className="h-px w-6 bg-gradient-to-r from-brand-500 to-transparent" />
              {eyebrow}
            </span>
            <h1 className="mt-2.5 font-display text-display-md font-bold text-balance text-ink">
              {title}
            </h1>
            {description && (
              <p className="mt-3 max-w-xl font-body text-body-md text-ink-variant text-pretty">
                {description}
              </p>
            )}
          </Reveal>

          <Reveal
            delay={120}
            aria-hidden="true"
            className="relative hidden w-[272px] shrink-0 lg:block"
          >
            <div className="relative mx-auto h-[214px] w-full">
              <div className="absolute inset-x-5 bottom-0 top-4 rotate-3 rounded-[2rem] border border-brand-100 bg-white/80 shadow-soft" />
              <div className="absolute inset-0 -rotate-2 overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-brand-700 to-brand-800 shadow-[0_28px_60px_-28px_rgba(0,64,42,.65)]">
                <span className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/10" />
                <span className="absolute -bottom-16 -left-10 h-44 w-44 rounded-full border border-white/10" />
                <span className="absolute inset-6 rounded-full border border-dashed border-white/20" />
                <div className="absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-brand-700 shadow-[0_16px_36px_-14px_rgba(0,35,22,.5)]">
                  <span className="absolute inset-2 rounded-full border border-brand-100" />
                  <Icon name="restaurant" size={34} />
                </div>
                <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 font-label text-[10px] uppercase tracking-[0.14em] text-white/90 backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F0D8A5]" />
                  Sejak 1994
                </span>
                <span className="absolute bottom-5 right-5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-label text-[10px] uppercase tracking-[0.12em] text-brand-700 shadow-soft">
                  <Icon name="sparkles" size={12} className="text-gold" />
                  Catering &amp; snack
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
