import { Reveal } from "@/components/atoms/Reveal";
import { Container } from "./Container";

export interface PageBannerProps {
  title: string;
  description?: string;
  eyebrow?: string;
}

export function PageBanner({
  title,
  description,
  eyebrow = "Nur'Qulbi Catering",
}: PageBannerProps) {
  return (
    <section className="relative overflow-hidden border-b border-hairline bg-canvas">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-brand-100/60 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-[#F0D8A5]/25 blur-3xl"
      />
      <Container className="relative py-9 md:py-12">
        <Reveal>
          <span className="label-caps text-brand-600">{eyebrow}</span>
          <h1 className="mt-2 font-display text-display-md font-bold text-balance text-ink">
            {title}
          </h1>
          {description && (
            <p className="mt-2.5 max-w-2xl font-body text-body-md text-ink-variant text-pretty">
              {description}
            </p>
          )}
        </Reveal>
      </Container>
    </section>
  );
}
