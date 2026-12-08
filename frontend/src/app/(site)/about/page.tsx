import { PageBanner } from "@/components/fragments/PageBanner";
import { Container } from "@/components/fragments/Container";
import { Text } from "@/components/atoms/Text";
import { generateSeo } from "@/lib/seo";
import { SITE } from "@/lib/constants";

export const metadata = generateSeo({
  title: "About",
  description: `Learn about ${SITE.fullName} — established since 1994 in Banyumanik, Semarang.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageBanner
        title="About us"
        description="A culinary business established in 1994, serving families and events across Semarang."
      />

      <Container size="narrow" className="py-14">
        <Text variant="h3">Our story</Text>
        <Text className="mt-4">
          Nur&apos;Qulbi Catering, Snack &amp; Kue Kering has been operating since 1994 from
          Jl. Ulin II No. 20, Banyumanik, Semarang. What began as a home-based kitchen has
          grown into a trusted partner for weddings, corporate events, family gatherings,
          and daily snack orders.
        </Text>

        <Text variant="h3" className="mt-10">
          What we offer
        </Text>
        <ul className="mt-4 list-disc space-y-2 pl-6 text-gray-600">
          <li>Catering for events of various sizes</li>
          <li>Snacks and dry cakes for daily needs and gifting</li>
          <li>Boxed meals for meetings and seminars</li>
          <li>Buffet and event packages with customizable menus</li>
        </ul>

        <Text variant="h3" className="mt-10">
          Visit us
        </Text>
        <Text className="mt-4">{SITE.address}</Text>
        <Text variant="small" className="mt-1">
          Open Monday–Saturday, 08:00–17:00
        </Text>
      </Container>
    </>
  );
}
