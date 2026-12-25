import type { Content, Product } from "@/types/database";

export const API_BASE = "http://localhost:4000/api";

export function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "product-1",
    name: "Paket Nasi Kotak",
    slug: "paket-nasi-kotak",
    category: "catering",
    price: 25000,
    description: "Nasi kotak lengkap dengan lauk.",
    imageUrl: null,
    minOrder: 20,
    calories: 650,
    sortOrder: 1,
    isPublished: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

export function makeContent(overrides: Partial<Content> = {}): Content {
  return {
    id: "content-1",
    businessName: "Nur'Qulbi Catering",
    tagline: "Serving delicious food since 1994",
    aboutText: "Katering rumahan di Semarang.",
    address: "Banyumanik, Semarang",
    operatingHours: "08.00-17.00",
    whatsappNumber: "08123456789",
    mapsUrl: "https://maps.google.com/?q=Banyumanik",
    instagramUrl: "https://instagram.com/nurqulbi",
    facebookUrl: null,
    tiktokUrl: null,
    linktreeUrl: null,
    websiteUrl: null,
    historyText: null,
    establishedYear: 1994,
    ownerName: "Ibu Nur",
    ownerTitle: "Pemilik",
    ownerMessage: null,
    ownerPhotoUrl: null,
    ...overrides,
  };
}
