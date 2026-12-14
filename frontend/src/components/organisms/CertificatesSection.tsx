import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { Certificate } from "@/types/database";
import { getMediaUrl } from "@/lib/utils";

export function CertificatesSection({ items }: { items: Certificate[] }) {
  if (items.length === 0) return null;

  return (
    <section
      id="sertifikat"
      aria-labelledby="certificates-title"
      className="relative overflow-hidden bg-[#F6F5EF] px-gutter-md py-16 md:px-gutter-lg md:py-20 lg:px-gutter-xl lg:py-24"
    >
      <div className="relative mx-auto max-w-6xl">
        <header className="mx-auto max-w-2xl text-center">
          <span className="font-label text-label-sm uppercase tracking-[.2em] text-brand-600">
            Terpercaya &amp; tersertifikasi
          </span>
          <h2
            id="certificates-title"
            className="mt-3 font-display text-display-lg-mobile font-extrabold text-ink lg:text-display-lg"
          >
            Sertifikat &amp; izin kami
          </h2>
          <p className="mt-4 font-body text-body-md leading-7 text-ink-variant">
            Kami menjaga kualitas dan keamanan pangan melalui sertifikasi resmi.
          </p>
        </header>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const imageUrl = getMediaUrl(item.imageUrl);
            const meta = [item.issuer, item.issuedYear ? `Tahun ${item.issuedYear}` : null]
              .filter(Boolean)
              .join(" · ");
            return (
              <figure
                key={item.id}
                className="card-3d-stone overflow-hidden rounded-2xl bg-white"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-warmstone">
                  {imageUrl ? (
                    <ResponsiveImage
                      src={imageUrl}
                      mediaPath={item.imageUrl}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-brand-600">
                      <Icon name="verified" size={48} />
                    </div>
                  )}
                </div>
                <figcaption className="p-5">
                  <h3 className="font-headline text-headline-md text-ink">{item.title}</h3>
                  {meta && (
                    <p className="mt-1 font-body text-body-sm text-ink-variant">{meta}</p>
                  )}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
