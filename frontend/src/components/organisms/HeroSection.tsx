import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { Reveal } from "@/components/atoms/Reveal";
import { SocialLinks } from "@/components/molecules/SocialLinks";
import { HeroVisual } from "@/components/organisms/HeroVisual";
import { getSocialLinks } from "@/lib/social";
import { getWhatsAppUrl } from "@/lib/utils";
import { Content } from "@/types/database";

export function HeroSection({
  content,
  productCount = 0,
}: {
  content: Content | null;
  productCount?: number;
}) {
  const whatsappUrl = getWhatsAppUrl(
    content?.whatsappNumber,
    `Halo ${content?.businessName ?? "Nur'Qulbi"}, saya ingin bertanya tentang menu.`
  );
  const socialLinks = getSocialLinks(content).slice(0, 6);
  const year = content?.establishedYear ?? 1994;

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-canvas"
    >
      <div
        aria-hidden
        className="hero-grid pointer-events-none absolute inset-0 opacity-70"
      />
      <div
        aria-hidden
        className="aurora-blob pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-brand-100/70 blur-3xl"
      />
      <div
        aria-hidden
        className="aurora-blob pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-gold/20 blur-3xl"
        style={{ animationDelay: "-7s" }}
      />
      <div
        aria-hidden
        className="aurora-blob pointer-events-none absolute right-1/3 top-1/2 h-56 w-56 rounded-full bg-brand-200/35 blur-3xl"
        style={{ animationDelay: "-12s" }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-gutter-md pb-10 pt-7 md:px-gutter-lg md:pt-11 lg:grid-cols-[1.04fr_.96fr] lg:gap-10 lg:px-gutter-xl lg:pb-14">
        <div className="relative z-10 max-w-2xl">
          <Reveal immediate>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 font-label text-label-sm uppercase tracking-[.14em] text-brand-700 shadow-soft backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
              </span>
              {content?.businessName ?? "Nur'Qulbi Catering"}
            </span>
          </Reveal>

          <Reveal immediate delay={80}>
            <h1
              id="hero-title"
              className="mt-5 font-display text-display-lg font-bold text-balance text-ink"
            >
              Hidangan istimewa
              <br />
              <span className="text-gradient-emerald">untuk momenmu.</span>
            </h1>
          </Reveal>

          <Reveal immediate delay={150}>
            <p className="mt-4 max-w-xl font-body text-body-md text-ink-variant text-pretty">
              {content?.tagline ??
                "Snack dan nasi kotak yang disiapkan untuk menemani momen spesialmu."}
            </p>
          </Reveal>

          <Reveal immediate delay={220}>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#paket"
                className="focus-ring group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-brand-600 px-5 py-3 font-label text-label-sm uppercase text-white shadow-[0_12px_30px_-12px_rgba(0,112,74,.7)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-lift"
              >
                Lihat menu
                <Icon
                  name="arrow-down"
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-y-0.5"
                />
                <span className="shine-layer" aria-hidden />
              </a>
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex items-center gap-2 rounded-full border border-brand-600/25 bg-white/85 px-5 py-3 font-label text-label-sm uppercase text-brand-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-600 hover:bg-white"
                >
                  <Icon name="whatsapp" size={17} />
                  Tanya via WhatsApp
                </a>
              ) : (
                <Link
                  href="/contact"
                  className="focus-ring inline-flex items-center gap-2 rounded-full border border-brand-600/25 bg-white/85 px-5 py-3 font-label text-label-sm uppercase text-brand-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
                >
                  Hubungi kami
                  <Icon name="arrow-right" size={16} />
                </Link>
              )}
            </div>
          </Reveal>

          <Reveal immediate delay={300}>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="font-label text-label-sm uppercase text-ink-variant">
                Terhubung
              </span>
              <SocialLinks links={socialLinks} size="sm" />
            </div>
          </Reveal>
        </div>

        <Reveal immediate delay={180} className="relative mx-auto w-full max-w-[360px] sm:max-w-[420px] lg:max-w-[460px]">
          <HeroVisual />

          <div className="animate-float-soft absolute -left-2 top-[12%] hidden rounded-2xl border border-hairline bg-white/95 px-3.5 py-2.5 shadow-soft backdrop-blur sm:-left-6 sm:block">
            <p className="font-label text-label-sm uppercase text-brand-700">
              Dibuat sepenuh hati
            </p>
            <p className="mt-0.5 font-body text-body-sm text-ink-variant">
              Untuk acara &amp; hari spesial
            </p>
          </div>
          <div
            className="animate-float-soft absolute -bottom-3 right-1 hidden rounded-2xl border border-hairline bg-white/95 px-3.5 py-2.5 shadow-soft backdrop-blur min-[420px]:block sm:-right-4"
            style={{ animationDelay: "-2.4s" }}
          >
            <span className="flex items-center gap-2 font-label text-label-sm uppercase text-ink">
              <Icon name="restaurant" size={15} className="text-brand-600" />
              Snack &amp; nasi kotak
            </span>
            {content?.operatingHours && (
              <p className="mt-0.5 font-body text-body-sm text-ink-variant">
                {content.operatingHours}
              </p>
            )}
          </div>
        </Reveal>
      </div>

      <div className="relative mx-auto max-w-7xl px-gutter-md pb-8 md:px-gutter-lg lg:px-gutter-xl lg:pb-10">
        <Reveal immediate delay={120}>
          <dl
            data-spotlight
            className="spotlight-card grid gap-3 rounded-2xl border border-hairline bg-white/70 p-2.5 shadow-soft backdrop-blur md:grid-cols-3"
          >
            {[
              { label: "Melayani sejak", value: String(year), icon: "verified" as const },
              {
                label: "Pilihan menu",
                value: productCount > 0 ? `${productCount} menu` : "Catering & snack",
                icon: "restaurant" as const,
              },
              { label: "Respon cepat", value: "Via WhatsApp", icon: "whatsapp" as const },
            ].map((item) => (
              <div
                key={item.label}
                className="group rounded-xl px-3.5 py-2.5 transition-colors duration-300 hover:bg-brand-50/70"
              >
                <dt className="flex items-center gap-2.5 font-label text-label-sm uppercase text-ink-variant">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                    <Icon name={item.icon} size={15} />
                  </span>
                  {item.label}
                </dt>
                <dd className="mt-1.5 font-headline text-title-md font-bold text-ink">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
