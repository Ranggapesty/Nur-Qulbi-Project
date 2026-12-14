import { Icon } from "@/components/atoms/Icon";
import { ResponsiveImage } from "@/components/atoms/ResponsiveImage";
import { Content } from "@/types/database";
import { getMediaUrl } from "@/lib/utils";

export function OwnerSection({ content }: { content: Content | null }) {
  const photoUrl = getMediaUrl(content?.ownerPhotoUrl);
  const name = content?.ownerName;
  const message = content?.ownerMessage;

  if (!photoUrl && !name && !message) return null;

  return (
    <section
      id="owner"
      aria-labelledby="owner-title"
      className="relative overflow-hidden bg-[#F6F5EF] px-gutter-md py-16 md:px-gutter-lg md:py-20 lg:px-gutter-xl lg:py-24"
    >
      <div className="pointer-events-none absolute -left-24 bottom-10 h-64 w-64 rounded-full bg-brand-100/70 blur-3xl" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-14">
        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute inset-4 rounded-[2rem] bg-brand-200/40 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] border-[6px] border-white bg-brand-50 shadow-[0_30px_80px_-40px_rgba(0,70,44,.45)]">
            {photoUrl ? (
              <ResponsiveImage
                src={photoUrl}
                mediaPath={content?.ownerPhotoUrl}
                sizes="(min-width: 768px) 45vw, 100vw"
                alt={name ? `Foto ${name}` : "Foto pemilik Nur'Qulbi"}
                width={480}
                height={560}
                loading="lazy"
                className="aspect-[6/7] w-full object-cover"
              />
            ) : (
              <div className="grid aspect-[6/7] w-full place-items-center bg-brand-50 text-brand-600">
                <Icon name="image" size={44} />
              </div>
            )}
          </div>
        </div>

        <div>
          <span className="font-label text-label-sm uppercase tracking-[.2em] text-brand-600">
            Sapa dari kami
          </span>
          <h2
            id="owner-title"
            className="mt-3 font-display text-display-lg-mobile font-extrabold text-ink lg:text-display-lg"
          >
            Kenalan dengan pemilik
          </h2>
          {message && (
            <blockquote className="mt-5 border-l-4 border-brand-300 pl-5">
              <p className="whitespace-pre-line font-body text-body-md leading-7 text-ink-variant">
                &ldquo;{message}&rdquo;
              </p>
            </blockquote>
          )}
          <div className="mt-6">
            <p className="font-headline text-headline-md text-ink">{name ?? "Pemilik"}</p>
            {content?.ownerTitle && (
              <p className="mt-1 font-label text-label-sm uppercase text-brand-600">
                {content.ownerTitle}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
