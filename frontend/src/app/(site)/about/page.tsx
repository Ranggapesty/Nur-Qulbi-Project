import Link from "next/link";
import { PageBanner } from "@/components/fragments/PageBanner";
import { Container } from "@/components/fragments/Container";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { Reveal } from "@/components/atoms/Reveal";
import { Icon } from "@/components/atoms/Icon";
import { SocialLinks } from "@/components/molecules/SocialLinks";
import { AboutSection } from "@/components/organisms/AboutSection";
import { CredibilitySection } from "@/components/organisms/CredibilitySection";
import { generateSeo } from "@/lib/seo";
import { SITE } from "@/lib/constants";
import { getPublicContent } from "@/features/content/server";
import {
  getPublicCertificates,
  getPublicGallery,
  getPublicTimeline,
} from "@/features/landing/server";
import { getSocialLinks } from "@/lib/social";

export const metadata = generateSeo({
  title: "Tentang Kami",
  description: `Kenali profil dan produk ${SITE.fullName}.`,
  path: "/about",
});

export default async function AboutPage() {
  const [{ content, error }, timeline, certificates, gallery] = await Promise.all([
    getPublicContent(),
    getPublicTimeline(),
    getPublicCertificates(),
    getPublicGallery(),
  ]);
  const socialLinks = getSocialLinks(content);

  return (
    <>
      <PageBanner
        title={`Tentang ${content?.businessName ?? SITE.name}`}
        description={content?.tagline ?? "Kenali profil dan pilihan produk Nur'Qulbi."}
      />

      {error && (
        <Container className="pt-5">
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 font-body text-body-sm text-red-700">
            {error}
          </p>
        </Container>
      )}

      <AboutSection content={content} events={timeline.items} />

      <section className="bg-canvas">
        <div className="mx-auto max-w-7xl px-gutter-md py-10 md:px-gutter-lg md:py-14 lg:px-gutter-xl">
          <Reveal>
            <SectionHeading
              eyebrow="Yang kami jaga"
              title="Tiga hal yang selalu kami utamakan."
              description="Bukan hanya soal rasa — tapi juga kerapian, ketepatan waktu, dan kepercayaan."
            />
          </Reveal>
          <div className="mt-6 grid gap-3.5 sm:grid-cols-3">
            {[
              {
                icon: "restaurant" as const,
                title: "Rasa yang konsisten",
                text: "Resep keluarga yang dijaga sejak 1994, disiapkan segar untuk setiap pesanan.",
              },
              {
                icon: "check-circle" as const,
                title: "Higienis & rapi",
                text: "Proses masak dan pengemasan mengikuti standar kebersihan dan sertifikasi.",
              },
              {
                icon: "whatsapp" as const,
                title: "Komunikasi langsung",
                text: "Konfirmasi menu, jumlah, dan jadwal langsung dengan admin melalui WhatsApp.",
              },
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 70}>
                <article
                  data-spotlight
                  className="spotlight-card group h-full rounded-2xl border border-hairline bg-white p-5 shadow-soft transition-all duration-300 ease-surface-enter hover:-translate-y-1 hover:border-brand-200 hover:shadow-soft-lg"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                    <Icon name={item.icon} size={20} />
                  </span>
                  <h3 className="mt-3.5 font-headline text-title-md font-bold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 font-body text-body-sm leading-6 text-ink-variant">
                    {item.text}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CredibilitySection certificates={certificates.items} gallery={gallery.items} />

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-gutter-md py-10 md:px-gutter-lg md:py-14 lg:px-gutter-xl">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-brand-700 px-6 py-8 text-white sm:px-10 sm:py-10">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl"
              />
              <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <span className="font-label text-label-sm uppercase tracking-[.16em] text-brand-100">
                    Siap membantu
                  </span>
                  <h2 className="mt-1.5 font-display text-headline-md font-bold">
                    Ada acara yang ingin kami bantu?
                  </h2>
                  <p className="mt-1.5 max-w-md font-body text-body-sm text-white/80">
                    Ceritakan kebutuhan Anda, kami bantu susun menu dan jumlahnya.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/#peminat"
                    className="focus-ring inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-label text-label-sm uppercase text-brand-700 transition-transform duration-300 hover:-translate-y-0.5"
                  >
                    Isi formulir
                    <Icon name="arrow-right" size={15} />
                  </Link>
                  {socialLinks.length > 0 && (
                    <SocialLinks
                      links={socialLinks}
                      size="sm"
                      itemClassName="!border-white/20 !bg-white/10 !text-white hover:!bg-white/20 hover:!text-white"
                    />
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
