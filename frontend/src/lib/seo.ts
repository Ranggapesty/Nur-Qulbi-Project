import type { Metadata } from "next";
import { SITE } from "./constants";

interface SeoProps {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
}

const DEFAULT_OG_IMAGE = "/opengraph-image";

export function generateSeo({ title, description, path = "", image }: SeoProps = {}): Metadata {
  const pageTitle = title ? `${title} | ${SITE.name}` : `${SITE.name} — ${SITE.tagline}`;
  const pageDescription = description ?? SITE.description;
  const url = `${SITE.url}${path}`;
  const rawImage = image ?? DEFAULT_OG_IMAGE;
  const imageUrl = rawImage.startsWith("http") ? rawImage : `${SITE.url}${rawImage}`;

  return {
    title: pageTitle,
    description: pageDescription,
    alternates: { canonical: url },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url,
      siteName: SITE.name,
      locale: "id_ID",
      type: "website",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: SITE.fullName }],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [imageUrl],
    },
  };
}
