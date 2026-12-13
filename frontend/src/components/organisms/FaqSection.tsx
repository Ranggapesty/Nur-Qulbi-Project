import { FaqItem, Content } from "@/types/database";

export interface FaqSectionProps {
  items: FaqItem[];
  content: Content | null;
}

export function FaqSection({ items, content }: FaqSectionProps) {
  if (items.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  const businessName = content?.businessName ?? "Nur'Qulbi Catering";

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="relative overflow-hidden bg-white px-gutter-md py-16 md:px-gutter-lg md:py-20 lg:px-gutter-xl lg:py-24"
    >
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="relative mx-auto max-w-3xl">
        <header className="mx-auto max-w-2xl text-center">
          <span className="font-label text-label-sm uppercase tracking-[.2em] text-brand-600">
            Pertanyaan umum
          </span>
          <h2
            id="faq-title"
            className="mt-3 font-display text-display-lg-mobile font-extrabold text-ink lg:text-display-lg"
          >
            Hal yang sering ditanyakan
          </h2>
          <p className="mt-4 font-body text-body-md leading-7 text-ink-variant">
            Belum menemukan jawaban? Hubungi {businessName} langsung melalui WhatsApp atau
            formulir peminat di bawah.
          </p>
        </header>

        <div className="mt-10 space-y-3">
          {items.map((item) => (
            <details
              key={item.id}
              className="group rounded-2xl border border-outline-variant/70 bg-white px-5 py-4 open:shadow-[0_18px_45px_-30px_rgba(0,70,44,.5)]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-headline text-body-md font-semibold text-ink marker:hidden [&::-webkit-details-marker]:hidden">
                {item.question}
                <span
                  aria-hidden
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 whitespace-pre-line font-body text-body-sm leading-6 text-ink-variant">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
