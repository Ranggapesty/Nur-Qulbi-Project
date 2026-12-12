import { Icon } from "@/components/atoms/Icon";
import { Content } from "@/types/database";
import { getExternalUrl, getWhatsAppUrl } from "@/lib/utils";

export function StoreInfoSection({ content }: { content: Content | null }) {
  const address = content?.address?.trim();
  const addressQuery = address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : null;
  const configuredMapUrl = getExternalUrl(content?.mapsUrl);
  const hasSpecificMapPin =
    configuredMapUrl &&
    /(maps\.app\.goo\.gl|goo\.gl\/maps|\/maps\/place\/|@-?\d|!3d-?\d)/i.test(
      configuredMapUrl
    );
  const mapUrl = hasSpecificMapPin ? configuredMapUrl : addressQuery ?? configuredMapUrl;
  const mapEmbedUrl = address
    ? `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=16&output=embed`
    : null;
  const whatsappUrl = getWhatsAppUrl(
    content?.whatsappNumber,
    `Halo ${content?.businessName ?? "Nur'Qulbi"}, saya ingin bertanya tentang menu.`
  );
  const socialLinks = [
    { label: "Instagram", shortLabel: "IG", url: getExternalUrl(content?.instagramUrl) },
    { label: "TikTok", shortLabel: "TT", url: getExternalUrl(content?.tiktokUrl) },
    { label: "Linktree", shortLabel: "WEB", url: getExternalUrl(content?.linktreeUrl) },
  ].filter((link): link is { label: string; shortLabel: string; url: string } => Boolean(link.url));

  return (
    <section
      id="informasi"
      aria-labelledby="store-info-title"
      className="relative overflow-hidden bg-[#F6F5EF] px-gutter-md py-16 md:px-gutter-lg md:py-20 lg:px-gutter-xl lg:py-24"
    >
      <div className="pointer-events-none absolute -left-24 top-16 h-64 w-64 rounded-full bg-brand-100/70 blur-3xl" />
      <div className="relative mx-auto max-w-7xl">
        <header className="mb-10 max-w-2xl">
          <span className="font-label text-label-sm uppercase tracking-[.2em] text-brand-600">
            Lebih dekat dengan kami
          </span>
          <h2
            id="store-info-title"
            className="mt-3 font-display text-display-lg-mobile font-extrabold text-ink lg:text-display-lg"
          >
            Dari dapur kami, untuk momenmu.
          </h2>
          <p className="mt-4 font-body text-body-md leading-7 text-ink-variant">
            {content?.aboutText ||
              `${content?.businessName ?? "Nur'Qulbi"} siap menemani acara dan keseharianmu dengan pilihan snack dan nasi kotak.`}
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[.9fr_1.1fr]">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <article className="card-3d-stone rounded-2xl bg-white p-6">
              <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <Icon name="location" size={21} />
              </span>
              <h3 className="font-headline text-headline-md text-ink">Kunjungi kami</h3>
              <p className="mt-2 font-body text-body-sm leading-6 text-ink-variant">
                {address || "Alamat toko belum ditambahkan."}
              </p>
              {content?.operatingHours && (
                <p className="mt-3 border-t border-outline-variant/50 pt-3 font-body text-body-sm text-ink-variant">
                  Jam operasional: <span className="font-semibold text-ink">{content.operatingHours}</span>
                </p>
              )}
              {mapUrl && (
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 font-label text-label-sm uppercase tracking-wider text-white transition-colors hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
                >
                  Buka di Google Maps
                  <Icon name="external-link" size={15} />
                </a>
              )}
            </article>

            <article className="card-3d-stone rounded-2xl bg-white p-6">
              <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F7EE] text-[#16854A]">
                <Icon name="whatsapp" size={21} />
              </span>
              <h3 className="font-headline text-headline-md text-ink">Pesan tanpa checkout</h3>
              <p className="mt-2 font-body text-body-sm leading-6 text-ink-variant">
                Pilih menu, tentukan jumlah, lalu lanjutkan percakapan langsung dengan kami.
              </p>
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-wider text-brand-600 transition-colors hover:text-brand-800"
                >
                  Chat WhatsApp
                  <Icon name="arrow-right" size={16} />
                </a>
              ) : (
                <p className="mt-4 font-body text-body-sm text-ink-variant">
                  Nomor WhatsApp belum diatur.
                </p>
              )}
            </article>

            <article className="card-3d-stone rounded-2xl bg-white p-6 sm:col-span-2 lg:col-span-1">
              <h3 className="font-headline text-headline-md text-ink">Ikuti cerita kami</h3>
              {socialLinks.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-3">
                  {socialLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-2 rounded-full border border-outline-variant bg-white px-4 py-2.5 font-label text-label-sm uppercase tracking-wider text-ink transition-all hover:-translate-y-1 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
                    >
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700 transition-colors group-hover:bg-white">
                        {link.shortLabel}
                      </span>
                      {link.label}
                      <Icon name="external-link" size={14} />
                    </a>
                  ))}
                </div>
              ) : (
                <p className="mt-2 font-body text-body-sm leading-6 text-ink-variant">
                  Tautan media sosial belum ditambahkan. Admin dapat mengaturnya dari dashboard.
                </p>
              )}
            </article>
          </div>

          <div
            id="lokasi"
            className="card-3d-stone min-h-[340px] overflow-hidden rounded-2xl bg-white p-2 sm:min-h-[440px]"
          >
            {mapEmbedUrl ? (
              <iframe
                title={`Peta lokasi ${content?.businessName ?? "toko"}`}
                src={mapEmbedUrl}
                className="h-full min-h-[340px] w-full rounded-xl border-0 sm:min-h-[440px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            ) : (
              <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-xl bg-brand-50 p-8 text-center sm:min-h-[440px]">
                <Icon name="location" size={36} className="text-brand-600" />
                <p className="mt-4 max-w-sm font-body text-body-md text-ink-variant">
                  Tambahkan alamat usaha di dashboard untuk menampilkan peta lokasi.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
