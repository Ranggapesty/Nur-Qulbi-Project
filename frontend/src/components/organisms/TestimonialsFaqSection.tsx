import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { Reveal } from "@/components/atoms/Reveal";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { Content, FaqItem, Testimonial } from "@/types/database";
import { getMediaUrl } from "@/lib/utils";
import { FaqAccordion } from "./FaqAccordion";

export interface TestimonialsFaqSectionProps {
  testimonials: Testimonial[];
  faqs: FaqItem[];
  content: Content | null;
}

export function TestimonialsFaqSection({
  testimonials,
  faqs,
  content,
}: TestimonialsFaqSectionProps) {
  if (testimonials.length === 0 && faqs.length === 0) return null;

  const jsonLd =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.answer,
            },
          })),
        }
      : null;

  return (
    <section
      id="testimoni"
      aria-labelledby="testimonials-title"
      className="relative overflow-hidden bg-white"
    >
      {jsonLd && (
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-12 h-64 w-64 rounded-full bg-gold/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-gutter-md py-12 md:px-gutter-lg md:py-16 lg:px-gutter-xl lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.08fr_.92fr] lg:gap-12">
          <div>
            <Reveal>
              <SectionHeading
                id="testimonials-title"
                eyebrow="Kata mereka"
                title="Momen yang mereka bagikan."
                description="Kepercayaan pelanggan adalah bagian terpenting dari perjalanan kami."
              />
            </Reveal>

            {testimonials.length > 0 && (
              <div className="mt-7 grid gap-3.5 sm:grid-cols-2">
                {testimonials.map((item, index) => {
                  const photoUrl = getMediaUrl(item.photoUrl);
                  const rating = Math.max(0, Math.min(5, item.rating));
                  return (
                    <Reveal key={item.id} delay={80 + index * 60}>
                      <figure
                        data-spotlight
                        className="spotlight-card group flex h-full flex-col rounded-2xl border border-hairline bg-canvas/60 p-4 transition-all duration-300 ease-surface-enter hover:-translate-y-1 hover:border-brand-200 hover:bg-white hover:shadow-soft-lg"
                      >
                        <div className="flex items-center justify-between">
                          <div
                            className="flex gap-0.5 text-gold"
                            role="img"
                            aria-label={`Penilaian ${rating} dari 5`}
                          >
                            {Array.from({ length: 5 }).map((_, starIndex) => (
                              <Icon
                                key={starIndex}
                                name="star"
                                size={14}
                                className={
                                  starIndex < rating
                                    ? "text-gold transition-transform duration-300 group-hover:scale-110"
                                    : "text-outline-variant"
                                }
                                style={{ transitionDelay: `${starIndex * 35}ms` }}
                              />
                            ))}
                          </div>
                          <Icon
                            name="quote"
                            size={18}
                            className="text-brand-100 transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110 group-hover:text-brand-300"
                          />
                        </div>
                        <blockquote className="mt-2.5 flex-1">
                          <p className="line-clamp-5 font-body text-body-sm leading-6 text-ink-variant">
                            &ldquo;{item.message}&rdquo;
                          </p>
                        </blockquote>
                        {photoUrl && (
                          <div className="mt-3 overflow-hidden rounded-xl border border-hairline bg-white">
                            <ResponsiveImage
                              src={photoUrl}
                              mediaPath={item.photoUrl}
                              sizes="(max-width: 640px) 100vw, 320px"
                              alt={`Bukti testimoni ${item.name}`}
                              width={640}
                              height={360}
                              loading="lazy"
                              className="h-40 w-full object-cover"
                            />
                            <p className="px-3 py-2 font-body text-[11px] text-ink-variant">
                              Foto pendukung testimoni
                            </p>
                          </div>
                        )}
                        <figcaption className="mt-3.5 flex items-center gap-2.5 border-t border-hairline pt-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-50 text-brand-700">
                            <span className="font-headline text-title-md font-bold">
                              {item.name.charAt(0).toUpperCase()}
                            </span>
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-label text-label-sm font-semibold uppercase text-ink">
                              {item.name}
                            </p>
                            {item.event && (
                              <p className="truncate font-body text-body-sm text-ink-variant">
                                {item.event}
                              </p>
                            )}
                          </div>
                        </figcaption>
                      </figure>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>

          <div id="faq" className="scroll-mt-24">
            <Reveal delay={120}>
              <SectionHeading
                id="faq-title"
                eyebrow="Pertanyaan umum"
                title="Hal yang sering ditanyakan."
                description={`Belum menemukan jawaban? Hubungi ${
                  content?.businessName ?? "Nur'Qulbi"
                } langsung melalui WhatsApp atau formulir peminat.`}
              />
            </Reveal>

            {faqs.length > 0 && (
              <Reveal delay={180} className="mt-6">
                <FaqAccordion items={faqs} />
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
