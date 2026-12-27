import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { Reveal } from "@/components/atoms/Reveal";
import { SectionHeading } from "@/components/molecules/SectionHeading";
import { Content, TimelineEvent } from "@/types/database";
import { getMediaUrl } from "@/lib/utils";

export interface AboutSectionProps {
  content: Content | null;
  events: TimelineEvent[];
  priority?: boolean;
}

export function AboutSection({ content, events, priority = false }: AboutSectionProps) {
  const photoUrl = getMediaUrl(content?.ownerPhotoUrl);
  const name = content?.ownerName;
  const message = content?.ownerMessage;
  const historyText = content?.historyText ?? content?.aboutText;
  const hasOwner = Boolean(photoUrl || name || message);

  if (!hasOwner && events.length === 0 && !historyText) return null;

  return (
    <section
      id="sejarah"
      aria-labelledby="about-title"
      className="relative overflow-hidden bg-white"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-28 top-24 h-64 w-64 rounded-full bg-brand-100/50 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-gutter-md py-12 md:px-gutter-lg md:py-16 lg:px-gutter-xl lg:py-20">
        <Reveal>
          <SectionHeading
            id="about-title"
            eyebrow="Cerita kami"
            title={
              content?.establishedYear
                ? `Sejak ${content.establishedYear}, dari dapur kami.`
                : "Perjalanan dari dapur kami."
            }
            description="Kami merawat resep, kualitas, dan pelayanan dari satu generasi ke generasi."
          />
        </Reveal>

        <div className="mt-8 grid gap-6 md:grid-cols-[.85fr_1.15fr] md:gap-7 lg:grid-cols-[.82fr_1.18fr] lg:gap-10">
          {hasOwner && (
            <Reveal
              immediate={priority}
              delay={priority ? 0 : 80}
              className="lg:sticky lg:top-24 lg:self-start"
            >
              <article
                id="owner"
                data-spotlight
                className="spotlight-card surface-card p-3 transition-all duration-300 ease-surface-enter hover:-translate-y-1 hover:shadow-soft-lg"
              >
                <div className="relative overflow-hidden rounded-xl bg-brand-50">
                  {photoUrl ? (
                    <ResponsiveImage
                      src={photoUrl}
                      mediaPath={content?.ownerPhotoUrl}
                      sizes="(min-width: 768px) 45vw, 100vw"
                      alt={name ? `Foto ${name}` : "Foto pemilik Nur'Qulbi"}
                      width={480}
                      height={560}
                      loading={priority ? "eager" : "lazy"}
                      fetchPriority={priority ? "high" : undefined}
                      className="aspect-[6/7] w-full object-cover transition-transform duration-700 ease-surface-enter hover:scale-[1.05]"
                    />
                  ) : (
                    <div className="grid aspect-[6/7] w-full place-items-center text-brand-500">
                      <Icon name="image" size={42} />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1.5 font-label text-label-sm uppercase text-brand-700 shadow-soft backdrop-blur">
                    <Icon name="quote" size={12} className="mr-1 inline" />
                    Sapa pemilik
                  </span>
                </div>

                <div className="px-3 pb-2 pt-4">
                  {message && (
                    <blockquote className="relative rounded-r-xl border-l-2 border-brand-300 bg-brand-50/50 py-2.5 pl-3.5 pr-3">
                      <p className="whitespace-pre-line font-body text-body-sm leading-6 text-ink-variant">
                        &ldquo;{message}&rdquo;
                      </p>
                    </blockquote>
                  )}
                  <div className="mt-4 border-t border-hairline pt-3">
                    <p className="font-headline text-title-md font-bold text-ink">
                      {name ?? "Pemilik"}
                    </p>
                    {content?.ownerTitle && (
                      <p className="mt-0.5 font-label text-label-sm uppercase text-brand-600">
                        {content.ownerTitle}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          )}

          <div className="min-w-0">
            {historyText && (
              <Reveal delay={140}>
                <p className="whitespace-pre-line font-body text-body-md text-ink-variant text-pretty">
                  {historyText}
                </p>
              </Reveal>
            )}

            {events.length > 0 && (
              <Reveal delay={200}>
                <ol className="relative mt-7 space-y-3 border-l border-brand-200/80 pl-5 sm:pl-6">
                  {events.map((event) => (
                    <li key={event.id} className="relative group">
                      <span
                        aria-hidden
                        className="absolute -left-[27px] top-4 h-3.5 w-3.5 rounded-full border-2 border-white bg-brand-600 shadow-[0_0_0_3px_rgba(0,145,85,.12)] transition-transform duration-300 group-hover:scale-125 sm:-left-[31px]"
                      />
                      <article
                        data-spotlight
                        className="spotlight-card rounded-2xl border border-hairline bg-canvas/70 p-4 transition-all duration-300 ease-surface-enter hover:-translate-y-1 hover:border-brand-200 hover:bg-white hover:shadow-soft-lg sm:p-5"
                      >
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-label text-label-sm font-semibold uppercase text-brand-700">
                            {event.year}
                          </span>
                          <h3 className="font-headline text-title-md font-bold text-ink">
                            {event.title}
                          </h3>
                        </div>
                        {event.description && (
                          <p className="mt-1.5 font-body text-body-sm leading-6 text-ink-variant">
                            {event.description}
                          </p>
                        )}
                      </article>
                    </li>
                  ))}
                </ol>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
