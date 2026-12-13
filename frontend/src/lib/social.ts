import type { IconName } from "@/components/atoms/Icon";
import { Content } from "@/types/database";
import { getExternalUrl, getWhatsAppUrl } from "./utils";

export type SocialKey =
  | "whatsapp"
  | "facebook"
  | "instagram"
  | "tiktok"
  | "linktree"
  | "maps"
  | "website";

export interface SocialLink {
  key: SocialKey;
  label: string;
  href: string;
  icon: IconName;
}

export function getSocialLinks(content: Content | null | undefined): SocialLink[] {
  const addressQuery = content?.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(content.address)}`
    : null;

  const candidates: Array<SocialLink | null> = [
    {
      key: "whatsapp",
      label: "WhatsApp",
      href: getWhatsAppUrl(content?.whatsappNumber) ?? "",
      icon: "whatsapp",
    },
    {
      key: "facebook",
      label: "Facebook",
      href: getExternalUrl(content?.facebookUrl) ?? "",
      icon: "facebook",
    },
    {
      key: "instagram",
      label: "Instagram",
      href: getExternalUrl(content?.instagramUrl) ?? "",
      icon: "instagram",
    },
    {
      key: "tiktok",
      label: "TikTok",
      href: getExternalUrl(content?.tiktokUrl) ?? "",
      icon: "tiktok",
    },
    {
      key: "linktree",
      label: "Linktree",
      href: getExternalUrl(content?.linktreeUrl) ?? "",
      icon: "linktree",
    },
    {
      key: "maps",
      label: "Google Maps",
      href: getExternalUrl(content?.mapsUrl) ?? addressQuery ?? "",
      icon: "map",
    },
    {
      key: "website",
      label: "Website",
      href: getExternalUrl(content?.websiteUrl) ?? "",
      icon: "external-link",
    },
  ];

  return candidates.filter((link): link is SocialLink => Boolean(link?.href));
}
