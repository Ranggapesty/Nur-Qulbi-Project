import { Content, TimelineEvent } from "@/types/database";

export interface HistorySectionProps {
  events: TimelineEvent[];
  content: Content | null;
}

export function HistorySection({ events, content }: HistorySectionProps) {
  const historyText = content?.historyText ?? content?.aboutText;
  if (events.length === 0 && !historyText) return null;

  const year = content?.establishedYear;

  return (
    <section
      id="sejarah"
      aria-labelledby="history-title"
      className="relative overflow-hidden bg-white px-gutter-md py-16 md:px-gutter-lg md:py-20 lg:px-gutter-xl lg:py-24"
    >
      <div className="pointer-events-none absolute -right-20 top-24 h-56 w-56 rounded-full bg-brand-100/60 blur-3xl" />
      <div className="relative mx-auto max-w-5xl">
        <header className="max-w-2xl">
          <span className="font-label text-label-sm uppercase tracking-[.2em] text-brand-600">
            Cerita kami
          </span>
          <h2
            id="history-title"
            className="mt-3 font-display text-display-lg-mobile font-extrabold text-ink lg:text-display-lg"
          >
            {year ? `Sejak ${year},` : "Perjalanan"} dari dapur kami
          </h2>
          {historyText && (
            <p className="mt-4 whitespace-pre-line font-body text-body-md leading-7 text-ink-variant">
              {historyText}
            </p>
          )}
        </header>

        {events.length > 0 && (
          <ol className="relative mt-12 space-y-6 border-l border-brand-200 pl-6 sm:pl-8">
            {events.map((event) => (
              <li key={event.id} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-[31px] top-3 h-4 w-4 rounded-full border-2 border-white bg-brand-600 shadow sm:-left-[39px]"
                />
                <article className="card-3d-stone rounded-2xl bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-brand-50 px-3 py-1 font-label text-label-sm font-semibold text-brand-700">
                      {event.year}
                    </span>
                    <h3 className="font-headline text-headline-md text-ink">{event.title}</h3>
                  </div>
                  {event.description && (
                    <p className="mt-2 font-body text-body-sm leading-6 text-ink-variant">
                      {event.description}
                    </p>
                  )}
                </article>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
