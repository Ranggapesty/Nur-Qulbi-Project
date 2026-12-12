export const SITE = {
  name: "Nur'Qulbi Catering",
  fullName: "Nur'Qulbi Catering, Snack & Kue Kering",
  tagline: "Serving delicious food since 1994",
  description:
    "Snack and boxed meals in Banyumanik, Semarang. Established since 1994; orders are confirmed directly via WhatsApp.",
  url: "https://nurqulbicatering.com",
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
  { value: "dry-cake", label: "Kue Kering" },
  { value: "boxed-meal", label: "Nasi Kotak" },
  { value: "event-package", label: "Paket Acara" },
  { value: "buffet", label: "Prasmanan" },
  { value: "other", label: "Lainnya" },
] as const;

export const PUBLIC_PRODUCT_CATEGORY_VALUES = ["snack", "boxed-meal"] as const;
export const PUBLIC_PRODUCT_CATEGORIES = PRODUCT_CATEGORIES.filter((category) =>
  PUBLIC_PRODUCT_CATEGORY_VALUES.some((value) => value === category.value)
);

export const TOKEN_STORAGE_KEY = "nurqulbi_admin_token";
