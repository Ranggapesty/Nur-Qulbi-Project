export const SITE = {
  name: "Nur'Qulbi Catering",
  fullName: "Nur'Qulbi Catering, Snack & Kue Kering",
  tagline: "Serving delicious food since 1994",
  description:
    "Catering, snacks, dry cakes, boxed meals, and event packages in Banyumanik, Semarang. Established since 1994.",
  url: "https://nurqulbicatering.com",
  address: "Jl. Ulin II No. 20, Banyumanik, Semarang",
  whatsappNumber: "6281234567890",
  instagramUrl: "https://instagram.com/",
  tiktokUrl: "https://tiktok.com/",
  linktreeUrl: "https://linktr.ee/",
  mapsEmbedUrl: "https://maps.google.com/?q=Banyumanik+Semarang",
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
  { value: "dry-cake", label: "Dry Cake" },
  { value: "boxed-meal", label: "Boxed Meal" },
  { value: "event-package", label: "Event Package" },
  { value: "buffet", label: "Buffet" },
  { value: "other", label: "Other" },
] as const;

export const TOKEN_STORAGE_KEY = "nurqulbi_admin_token";
