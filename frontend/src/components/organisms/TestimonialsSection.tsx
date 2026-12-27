import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { Testimonial } from "@/types/database";
import { getMediaUrl } from "@/lib/utils";

export function TestimonialsSection({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null;

  return (
    <section
      id="testimoni"
      aria-labelledby="testimonials-title"
      className="relative overflow-hidden bg-white px-gutter-md py-16 md:px-gutter-lg md:py-20 lg:px-gutter-xl lg:py-24"
    >
      <div className="pointer-events-none absolute -right-24 top-10 h-64 w-64 rounded-full bg-gold/30 blur-3xl" />
      <div className="relative mx-auto max-w-7xl">
        <header className="mx-auto max-w-2xl text-center">
          <span className="font-label text-label-sm uppercase tracking-[.2em] text-brand-600">
            Kata mereka
          </span>
          <h2
            id="testimonials-title"
            className="mt-3 font-display text-display-lg-mobile font-extrabold text-ink lg:text-display-lg"
          >
            Momen yang mereka bagikan
          </h2>
          <p className="mt-4 font-body text-body-md leading-7 text-ink-variant">
            Kepercayaan pelanggan adalah bagian terpenting dari perjalanan kami.
          </p>
        </header>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const photoUrl = getMediaUrl(item.photoUrl);
            const rating = Math.max(0, Math.min(5, item.rating));
            return (
              <figure
                key={item.id}
                className="card-3d-stone flex h-full flex-col rounded-2xl bg-white p-6"
              >
                <div
                  className="flex gap-1 text-gold"
                  role="img"
                  aria-label={`Penilaian ${rating} dari 5`}
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Icon
                      key={index}
                      name="star"
                      size={16}
                      className={index < rating ? "text-gold" : "text-outline-variant"}
                    />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1">
                  <p className="font-body text-body-md leading-7 text-ink-variant">
                    &ldquo;{item.message}&rdquo;
                  </p>
                </blockquote>
                {photoUrl && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-outline-variant/50 bg-canvas">
                    <ResponsiveImage
                      src={photoUrl}
                      mediaPath={item.photoUrl}
                      sizes="(max-width: 640px) 100vw, 360px"
                      alt={`Bukti testimoni ${item.name}`}
                      width={640}
                      height={360}
                      loading="lazy"
                      className="h-44 w-full object-cover"
                    />
                    <p className="px-3 py-2 font-body text-body-sm text-ink-variant">
                      Foto pendukung testimoni
                    </p>
                  </div>
                )}
                <figcaption className="mt-6 flex items-center gap-3 border-t border-outline-variant/50 pt-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-50 text-brand-700">
                    <span className="font-headline text-headline-md">
                      {item.name.charAt(0).toUpperCase()}
                    </span>
                  </span>
                  <div>
                    <p className="font-label text-label-sm font-semibold uppercase text-ink">
                      {item.name}
                    </p>
                    {item.event && (
                      <p className="font-body text-body-sm text-ink-variant">{item.event}</p>
                    )}
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
