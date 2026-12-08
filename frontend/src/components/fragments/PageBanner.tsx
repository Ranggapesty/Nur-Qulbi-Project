import { Text } from "@/components/atoms/Text";
import { Container } from "./Container";

export interface PageBannerProps {
  title: string;
  description?: string;
}

export function PageBanner({ title, description }: PageBannerProps) {
  return (
    <section className="relative overflow-hidden border-b border-outline-variant/40 bg-mint py-14">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-white/60"
      />
      <Container className="relative">
        <span className="label-caps text-brand-600">Nur&apos;Qulbi Catering</span>
        <Text
          as="h1"
          variant="h1"
          className="mt-2 font-display text-display-lg-mobile font-extrabold text-brand-600 lg:text-display-lg"
        >
          {title}
        </Text>
        {description && (
          <Text variant="body" className="mt-3 max-w-2xl text-ink-variant">
            {description}
          </Text>
        )}
      </Container>
    </section>
  );
}
