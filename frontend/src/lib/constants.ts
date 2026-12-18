const DEFAULT_SITE_URL = "http://localhost:3000";

function normalizeSiteUrl(value: string | undefined): string {
  const candidate = (value ?? "").trim();
  if (!candidate) return DEFAULT_SITE_URL;
  try {
    return new URL(candidate).origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export const SITE = {
  name: "Nur'Qulbi Catering",
  fullName: "Nur'Qulbi Catering, Snack & Kue Kering",
  tagline: "Serving delicious food since 1994",
  description:
    "Snack and boxed meals in Banyumanik, Semarang. Established since 1994; orders are confirmed directly via WhatsApp.",
  url: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL),
} as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/products", label: "Products" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
] as const;

export const PRODUCT_CATEGORIES = [
  { value: "catering", label: "Catering" },
  { value: "snack", label: "Snack" },
] as const;

export const PUBLIC_PRODUCT_CATEGORIES = PRODUCT_CATEGORIES;
export const PUBLIC_PRODUCT_CATEGORY_VALUES = PRODUCT_CATEGORIES.map((category) => category.value);

export const TOKEN_STORAGE_KEY = "nurqulbi_admin_token";
