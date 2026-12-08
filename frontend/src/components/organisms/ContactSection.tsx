import { Icon } from "@/components/atoms/Icon";
import { Content } from "@/types/database";
import { getExternalUrl, getWhatsAppUrl } from "@/lib/utils";

export function ContactSection({ content }: { content: Content | null }) {
  const whatsappUrl = getWhatsAppUrl(content?.whatsappNumber);
  const mapsUrl = getExternalUrl(content?.mapsUrl);

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-6 py-14 lg:px-8">
      <div className="overflow-hidden rounded-xl bg-brand-600 px-6 py-10 text-center text-white shadow-ambient-emerald sm:px-10">
        <span className="label-caps text-brand-100">{content?.businessName ?? "Nur'Qulbi"}</span>
        <h2 className="mt-2 font-display text-headline-lg font-bold sm:text-display-lg-mobile">
          Ada yang ingin ditanyakan?
        </h2>
        <p className="mx-auto mt-3 max-w-xl font-body text-body-md text-white/85">
          Hubungi kami untuk mendapatkan informasi lebih lanjut tentang menu dan layanan.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-label text-label-sm uppercase tracking-widest text-ink shadow-sm transition-colors duration-state-change hover:bg-mint"
            >
              <Icon name="whatsapp" size={16} className="text-brand-600" />
              Chat WhatsApp
            </a>
          )}
          {mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/50 px-6 py-3 font-label text-label-sm uppercase tracking-widest text-white transition-colors duration-state-change hover:bg-brand-700"
            >
              <Icon name="location" size={16} />
              Lihat Lokasi
            </a>
          )}
          {!whatsappUrl && !mapsUrl && (
            <span className="font-body text-body-sm text-white/80">
              Informasi kontak belum tersedia.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
