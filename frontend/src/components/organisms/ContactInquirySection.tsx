import { Icon } from "@/components/atoms/Icon";
import { Reveal } from "@/components/atoms/Reveal";
import { SocialLinks } from "@/components/molecules/SocialLinks";
import { getSocialLinks } from "@/lib/social";
import { getWhatsAppUrl } from "@/lib/utils";
import { Content } from "@/types/database";
import { InquiryFormCard } from "./InquiryFormCard";

export function ContactInquirySection({ content }: { content: Content | null }) {
  const address = content?.address?.trim();
  const sortedSocials = getSocialLinks(content);
  const whatsappUrl = getWhatsAppUrl(
    content?.whatsappNumber,
    `Halo ${content?.businessName ?? "Nur'Qulbi"}, saya ingin bertanya tentang pesanan.`
  );
  const mapEmbedUrl = address
    ? `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=16&output=embed`
    : null;

  return (
    <section
      id="peminat"
      aria-labelledby="contact-inquiry-title"
      className="relative overflow-hidden bg-canvas"
    >
      <div className="relative mx-auto max-w-7xl px-gutter-md py-12 md:px-gutter-lg md:py-16 lg:px-gutter-xl lg:py-20">
        <div className="grid gap-5 lg:grid-cols-[.92fr_1.08fr] lg:gap-7">
          <Reveal className="min-w-0">
            <div
              id="informasi"
              data-spotlight
              className="spotlight-card relative h-full rounded-3xl bg-brand-700 p-5 text-white shadow-soft-lg sm:p-7 scroll-mt-24"
            >
              <div
                aria-hidden
                className="aurora-blob pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl"
              />
              <div
                aria-hidden
                className="aurora-blob pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full bg-brand-400/20 blur-3xl"
                style={{ animationDelay: "-8s" }}
              />
              <div className="relative">
                <span className="font-label text-label-sm uppercase tracking-[.16em] text-brand-100">
                  Lebih dekat dengan kami
                </span>
                <h2
                  id="contact-inquiry-title"
                  className="mt-2 font-display text-display-md font-bold text-balance"
                >
                  Pesan, tanya, atau mampir.
                </h2>
                <p className="mt-2.5 max-w-md font-body text-body-sm text-white/80">
                  {content?.aboutText ||
                    "Kami siap menemani acara dan keseharianmu dengan pilihan snack dan nasi kotak."}
                </p>

                <div className="mt-5 space-y-2.5">
                  <div className="flex items-start gap-3 rounded-xl bg-white/10 px-3.5 py-3 backdrop-blur-sm">
                    <Icon name="location" size={18} className="mt-0.5 shrink-0 text-brand-100" />
                    <div>
                      <p className="font-label text-label-sm uppercase text-brand-100">
                        Alamat
                      </p>
                      <p className="mt-0.5 font-body text-body-sm leading-5 text-white/90">
                        {address || "Alamat toko belum ditambahkan."}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl bg-white/10 px-3.5 py-3 backdrop-blur-sm">
                    <Icon name="restaurant" size={18} className="mt-0.5 shrink-0 text-brand-100" />
                    <div>
                      <p className="font-label text-label-sm uppercase text-brand-100">
                        Jam operasional
                      </p>
                      <p className="mt-0.5 font-body text-body-sm leading-5 text-white/90">
                        {content?.operatingHours || "Belum ditambahkan."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring group inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 font-label text-label-sm uppercase text-brand-700 transition-all duration-300 hover:-translate-y-0.5 hover:bg-mint hover:shadow-lift"
                    >
                      <Icon name="whatsapp" size={16} />
                      Chat WhatsApp
                      <Icon
                        name="arrow-right"
                        size={15}
                        className="transition-transform duration-300 group-hover:translate-x-0.5"
                      />
                    </a>
                  )}
                  {sortedSocials.length > 0 && (
                    <SocialLinks
                      links={sortedSocials}
                      size="sm"
                      itemClassName="!border-white/20 !bg-white/10 !text-white hover:!bg-white/20 hover:!text-white"
                    />
                  )}
                </div>

                <div className="mt-4 overflow-hidden rounded-xl border border-white/15 bg-white/10 p-1">
                  {mapEmbedUrl ? (
                    <iframe
                      title={`Peta lokasi ${content?.businessName ?? "toko"}`}
                      src={mapEmbedUrl}
                      className="h-44 w-full rounded-lg border-0 transition-all duration-500 hover:brightness-[1.03] sm:h-48"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex h-44 flex-col items-center justify-center rounded-lg bg-white/5 p-6 text-center sm:h-48">
                      <Icon name="map" size={28} className="text-brand-100" />
                      <p className="mt-2 max-w-xs font-body text-body-sm text-white/75">
                        Tambahkan alamat usaha di dashboard untuk menampilkan peta.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100} className="min-w-0">
            <InquiryFormCard content={content} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
