import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { Reveal } from "@/components/atoms/Reveal";
import { FoodIllustration } from "@/components/molecules/FoodIllustration";
import { SocialLinks } from "@/components/molecules/SocialLinks";
import { getSocialLinks } from "@/lib/social";
import { getWhatsAppUrl } from "@/lib/utils";
import { Content } from "@/types/database";

export function HeroSection({ content }: { content: Content | null }) {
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
        className="pointer-events-none absolute -right-32 -top-24 h-96 w-96 rounded-full bg-brand-100/70 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#F0D8A5]/30 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-gutter-md pb-10 pt-7 md:px-gutter-lg md:pt-11 lg:grid-cols-[1.04fr_.96fr] lg:gap-10 lg:px-gutter-xl lg:pb-14">
        <div className="relative z-10 max-w-2xl">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/85 px-3.5 py-1.5 font-label text-label-sm uppercase tracking-[.14em] text-brand-700 shadow-soft backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              {content?.businessName ?? "Nur'Qulbi Catering"}
            </span>
          </Reveal>

          <Reveal delay={80}>
            <h1
              id="hero-title"
              className="mt-5 font-display text-display-lg font-bold text-balance text-ink"
            >
              Hidangan istimewa
              <br />
              <span className="text-brand-600">untuk momenmu.</span>
            </h1>
          </Reveal>

          <Reveal delay={150}>
            <p className="mt-4 max-w-xl font-body text-body-md text-ink-variant text-pretty">
              {content?.tagline ??
                "Snack dan nasi kotak yang disiapkan untuk menemani momen spesialmu."}
            </p>
          </Reveal>

          <Reveal delay={220}>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#paket"
                className="focus-ring group inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-3 font-label text-label-sm uppercase tracking-wider text-white shadow-[0_12px_30px_-12px_rgba(0,112,74,.7)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-lift"
              >
                Lihat menu
                <Icon
                  name="arrow-down"
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-y-0.5"
                />
              </a>
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex items-center gap-2 rounded-full border border-brand-600/25 bg-white/85 px-5 py-3 font-label text-label-sm uppercase tracking-wider text-brand-700 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-600 hover:bg-white"
                >
                  <Icon name="whatsapp" size={17} />
                  Tanya via WhatsApp
                </a>
              ) : (
                <Link
                  href="/contact"
                  className="focus-ring inline-flex items-center gap-2 rounded-full border border-brand-600/25 bg-white/85 px-5 py-3 font-label text-label-sm uppercase tracking-wider text-brand-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
                >
                  Hubungi kami
                  <Icon name="arrow-right" size={16} />
                </Link>
              )}
            </div>
          </Reveal>

          <Reveal delay={300}>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="font-label text-label-sm uppercase tracking-wider text-ink-variant">
                Terhubung
              </span>
              <SocialLinks links={socialLinks} size="sm" />
            </div>
          </Reveal>
        </div>

        <Reveal delay={180} className="relative mx-auto w-full max-w-[360px] sm:max-w-[420px] lg:max-w-[460px]">
          <div className="absolute inset-[10%] rounded-[38%] bg-brand-100/70 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2.25rem] border border-white/90 bg-white/70 p-3 shadow-soft-lg backdrop-blur-sm sm:p-4">
            <div className="relative grid aspect-[1.12/1] place-items-center overflow-hidden rounded-[1.9rem] bg-[radial-gradient(ellipse_at_55%_45%,rgba(255,255,255,.98),rgba(226,241,231,.72)_58%,rgba(205,228,213,.65))]">
              <div className="absolute left-[13%] top-[15%] h-2.5 w-2.5 rounded-full bg-gold shadow-[0_0_0_7px_rgba(201,154,46,.12)]" />
              <div className="absolute right-[14%] top-[26%] h-2 w-2 rounded-full bg-brand-400 shadow-[0_0_0_6px_rgba(51,167,119,.13)]" />
              <div className="absolute bottom-[13%] right-[22%] h-1.5 w-1.5 rounded-full bg-[#D98A54] shadow-[0_0_0_6px_rgba(217,138,84,.13)]" />
              <FoodIllustration
                variant="boxed-meal"
                className="dish-3d animate-float-slow relative z-10 w-[90%] max-w-[400px] drop-shadow-[0_24px_26px_rgba(35,65,46,.22)] transition-transform duration-500 hover:rotate-2"
              />
            </div>
          </div>

          <div className="absolute -left-2 top-[12%] hidden rounded-2xl border border-hairline bg-white/95 px-3.5 py-2.5 shadow-soft backdrop-blur sm:-left-6 sm:block">
            <p className="font-label text-label-sm uppercase tracking-wider text-brand-700">
              Dibuat sepenuh hati
            </p>
            <p className="mt-0.5 font-body text-body-sm text-ink-variant">
              Untuk acara &amp; hari spesial
            </p>
          </div>
          <div className="absolute -bottom-3 right-1 hidden rounded-2xl border border-hairline bg-white/95 px-3.5 py-2.5 shadow-soft backdrop-blur min-[420px]:block sm:-right-4">
            <span className="flex items-center gap-2 font-label text-label-sm uppercase tracking-wider text-ink">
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
        <Reveal delay={120}>
          <dl className="grid gap-3 rounded-2xl border border-hairline bg-white/70 p-2.5 shadow-soft backdrop-blur md:grid-cols-3">
            {[
              { label: "Melayani sejak", value: String(year), icon: "verified" as const },
              { label: "Kategori menu", value: "7 pilihan", icon: "restaurant" as const },
              { label: "Respon cepat", value: "Via WhatsApp", icon: "whatsapp" as const },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 transition-colors duration-300 hover:bg-brand-50/70"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
                  <Icon name={item.icon} size={17} />
                </span>
                <div>
                  <dt className="font-label text-label-sm uppercase text-ink-variant">
                    {item.label}
                  </dt>
                  <dd className="font-headline text-title-md font-bold text-ink">{item.value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
