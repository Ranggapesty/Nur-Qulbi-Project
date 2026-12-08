import { PageBanner } from "@/components/fragments/PageBanner";
import { ContactSection } from "@/components/organisms/ContactSection";
import { Container } from "@/components/fragments/Container";
import { Text } from "@/components/atoms/Text";
import { generateSeo } from "@/lib/seo";
import { SITE } from "@/lib/constants";

export const metadata = generateSeo({
  title: "Contact",
  description: `Contact ${SITE.fullName} via WhatsApp or visit us at ${SITE.address}.`,
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageBanner
        title="Contact us"
        description="Ask about menus, pricing, and availability — we usually reply quickly on WhatsApp."
      />

      <div className="border-b border-gray-100 bg-white">
        <ContactSection />
      </div>

      <Container size="narrow" className="py-14">
        <div className="rounded-2xl overflow-hidden border border-gray-200">
          <iframe
            title="Google Maps location"
            src={SITE.mapsEmbedUrl.replace("https://maps.google.com/?q=", "https://www.google.com/maps?q=") + "&output=embed"}
            className="h-80 w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl bg-gray-50 p-5">
            <Text variant="h4">Address</Text>
            <Text variant="small" className="mt-2">
              {SITE.address}
            </Text>
          </div>
          <div className="rounded-xl bg-gray-50 p-5">
            <Text variant="h4">Operating hours</Text>
            <Text variant="small" className="mt-2">
              Monday–Saturday, 08:00–17:00 WIB
            </Text>
          </div>
        </div>
      </Container>
    </>
  );
}
