import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";
import { FoodIllustration } from "@/components/molecules/FoodIllustration";
import { getWhatsAppUrl } from "@/lib/utils";
import { Content } from "@/types/database";

export function HeroSection({ content }: { content: Content | null }) {
  const whatsappUrl = getWhatsAppUrl(
    content?.whatsappNumber,
    `Halo ${content?.businessName ?? "Nur'Qulbi"}, saya ingin bertanya tentang menu.`
  );

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-[#F6F5EF] px-gutter-md pb-14 pt-8 md:px-gutter-lg md:pb-20 md:pt-12 lg:px-gutter-xl lg:pb-24"
    >
      <div className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full bg-brand-100/70 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-[#F0D8A5]/40 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-8">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-4 py-2 font-label text-label-sm uppercase tracking-[.16em] text-brand-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-brand-500" />
            {content?.businessName ?? "Nur'Qulbi Catering"}
          </span>
          <h1
            id="hero-title"
            className="mt-6 font-display text-display-lg-mobile font-extrabold leading-tight text-ink lg:text-[56px] lg:leading-[1.08]"
          >
            Hidangan istimewa
            <br />
            <span className="text-brand-600">untuk momenmu.</span>
          </h1>
          <p className="mt-5 max-w-xl font-body text-body-md leading-7 text-ink-variant md:text-[16px]">
            {content?.tagline ??
              "Snack dan nasi kotak yang disiapkan untuk menemani momen spesialmu."}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href="#paket"
              className="group inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3.5 font-label text-label-sm uppercase tracking-wider text-white shadow-[0_12px_30px_-12px_rgba(0,112,74,.7)] transition-all hover:-translate-y-1 hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              Lihat menu
              <Icon name="arrow-down" size={16} className="transition-transform group-hover:translate-y-1" />
            </a>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-brand-600/25 bg-white/80 px-6 py-3.5 font-label text-label-sm uppercase tracking-wider text-brand-700 transition-all hover:-translate-y-1 hover:border-brand-600 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
              >
                <Icon name="whatsapp" size={17} />
                Tanya via WhatsApp
              </a>
            ) : (
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-brand-600/25 bg-white/80 px-6 py-3.5 font-label text-label-sm uppercase tracking-wider text-brand-700 transition-all hover:-translate-y-1 hover:bg-white"
              >
                Hubungi kami
                <Icon name="arrow-right" size={16} />
              </Link>
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {["Snack", "Nasi kotak", "Pesan langsung via WhatsApp"].map((item) => (
              <span
                key={item}
                className="rounded-full bg-white/75 px-3.5 py-2 font-body text-body-sm text-ink-variant shadow-sm transition-all hover:-translate-y-1 hover:bg-white hover:text-brand-700"
              >
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[510px] [perspective:1200px]">
          <div className="absolute inset-[8%] rounded-[36%] bg-brand-100/70 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/80 bg-white/55 p-3 shadow-[0_30px_90px_-40px_rgba(0,70,44,.4)] backdrop-blur-sm sm:p-5">
            <div className="relative grid aspect-[1.13/1] place-items-center overflow-hidden rounded-[2rem] bg-[radial-gradient(ellipse_at_55%_45%,rgba(255,255,255,.98),rgba(226,241,231,.72)_58%,rgba(205,228,213,.65))]">
              <div className="absolute left-[13%] top-[15%] h-3 w-3 rounded-full bg-gold shadow-[0_0_0_8px_rgba(201,154,46,.12)]" />
              <div className="absolute right-[14%] top-[26%] h-2.5 w-2.5 rounded-full bg-brand-400 shadow-[0_0_0_7px_rgba(51,167,119,.13)]" />
              <div className="absolute bottom-[13%] right-[22%] h-2 w-2 rounded-full bg-[#D98A54] shadow-[0_0_0_7px_rgba(217,138,84,.13)]" />
              <FoodIllustration
                variant="boxed-meal"
                className="dish-3d animate-float-slow relative z-10 w-[90%] max-w-[410px] drop-shadow-[0_24px_26px_rgba(35,65,46,.22)] transition-transform duration-500 hover:rotate-2"
              />
            </div>
          </div>

          <div className="card-3d-stone absolute -left-2 top-[13%] rounded-2xl bg-white/95 px-4 py-3 shadow-lg sm:-left-7">
            <p className="font-label text-label-sm uppercase tracking-wider text-brand-700">Dibuat sepenuh hati</p>
            <p className="mt-1 font-body text-body-sm text-ink-variant">Untuk acara dan hari spesial</p>
          </div>
          <div className="card-3d-stone absolute -bottom-3 right-1 rounded-2xl bg-white/95 px-4 py-3 shadow-lg sm:-right-4">
            <span className="flex items-center gap-2 font-label text-label-sm uppercase tracking-wider text-ink">
              <Icon name="restaurant" size={16} className="text-brand-600" />
              Snack &amp; nasi kotak
            </span>
            {content?.operatingHours && (
              <p className="mt-1 font-body text-body-sm text-ink-variant">
                {content.operatingHours}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
