export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  price: number | null;
  description: string | null;
  imageUrl: string | null;
  minOrder: number | null;
  calories: number | null;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  imageUrl: string;
  caption: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Content {
  id: string;
  businessName: string;
  tagline: string | null;
  aboutText: string | null;
  address: string | null;
  operatingHours: string | null;
  whatsappNumber: string | null;
  mapsUrl: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  linktreeUrl: string | null;
  websiteUrl: string | null;
}

export interface AuthUser {
  id: string;
  username: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}
