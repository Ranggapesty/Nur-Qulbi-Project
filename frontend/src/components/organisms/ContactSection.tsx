import { SITE } from "@/lib/constants";
import { Icon, IconName } from "@/components/atoms/Icon";

const features: { icon: IconName; title: string; desc: string }[] = [
  { icon: "check", title: "100% Halal & Higienis", desc: "Bahan segar diproses dengan standar kebersihan tinggi." },
  { icon: "location", title: "Gratis Ongkir Area Kota", desc: "Gratis ongkos kirim untuk area Semarang tertentu." },
  { icon: "edit", title: "Menu Custom Sesuai Acara", desc: "Paket dapat disesuaikan dengan jumlah porsi dan menu." },
];

export function ContactSection() {
  return (
    <section className="relative z-10 mx-auto max-w-7xl px-6 py-14 lg:px-8">
      {/* Trust features */}
      <div className="grid gap-6 sm:grid-cols-3">
        {features.map((f) => (
          <div key={f.title} className="flex flex-col items-start gap-3 rounded-xl bg-warmstone p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-600 text-white">
              <Icon name={f.icon} size={20} />
            </span>
            <h3 className="font-headline text-headline-md text-ink">{f.title}</h3>
            <p className="font-body text-body-md text-ink-variant">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* CTA band */}
      <div className="mt-12 overflow-hidden rounded-xl bg-brand-600 px-6 py-10 text-center text-white shadow-ambient-emerald sm:px-10">
        <span className="label-caps text-brand-100">Hubungi Kami</span>
        <h2 className="mt-2 font-display text-headline-lg font-bold sm:text-display-lg-mobile">
          Siap pesan untuk acaramu?
        </h2>
        <p className="mx-auto mt-3 max-w-xl font-body text-body-md text-white/85">
          Konsultasikan menu, jumlah porsi, dan jadwal pengiriman langsung dengan tim kami
          melalui WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={`https://wa.me/${SITE.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-label text-label-sm uppercase tracking-widest text-ink shadow-sm transition-colors duration-state-change hover:bg-mint"
          >
            <Icon name="whatsapp" size={16} className="text-brand-600" />
            Chat WhatsApp
          </a>
          <a
            href={SITE.mapsEmbedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/50 px-6 py-3 font-label text-label-sm uppercase tracking-widest text-white transition-colors duration-state-change hover:bg-brand-700"
          >
            <Icon name="location" size={16} />
            Lihat Lokasi
          </a>
        </div>
      </div>
    </section>
  );
}
