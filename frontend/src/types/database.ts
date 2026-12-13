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
  facebookUrl: string | null;
  tiktokUrl: string | null;
  linktreeUrl: string | null;
  websiteUrl: string | null;
  historyText: string | null;
  establishedYear: number | null;
  ownerName: string | null;
  ownerTitle: string | null;
  ownerMessage: string | null;
  ownerPhotoUrl: string | null;
}

export interface TimelineEvent {
  id: string;
  year: number;
  title: string;
  description: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string | null;
  issuedYear: number | null;
  imageUrl: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  event: string | null;
  rating: number;
  message: string;
  photoUrl: string | null;
  isPublished: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export const INQUIRY_STATUS_VALUES = ["new", "contacted", "closed"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUS_VALUES)[number];

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  productName: string | null;
  quantity: number | null;
  eventDate: string | null;
  message: string | null;
  source: string;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  username: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}
