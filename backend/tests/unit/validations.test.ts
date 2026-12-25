import { describe, expect, it } from "vitest";
import { loginSchema } from "../../src/modules/auth/auth.validation";
import { productInputSchema, productListQuerySchema } from "../../src/modules/products/products.validation";
import { inquiryInputSchema, inquiryListQuerySchema, inquiryStatusSchema } from "../../src/modules/inquiries/inquiries.validation";
import { contentSchema } from "../../src/modules/content/content.validation";
import { galleryInputSchema } from "../../src/modules/gallery/gallery.validation";
import { testimonialInputSchema } from "../../src/modules/testimonials/testimonials.validation";
import { timelineInputSchema } from "../../src/modules/timeline/timeline.validation";
import { certificateInputSchema } from "../../src/modules/certificates/certificates.validation";
import { faqInputSchema } from "../../src/modules/faqs/faqs.validation";

describe("auth validation", () => {
  it("accepts a valid login payload", () => {
    const result = loginSchema.safeParse({ username: "admin", password: "secret" });
    expect(result.success).toBe(true);
  });

  it("rejects missing credentials and oversized fields", () => {
    expect(loginSchema.safeParse({}).success).toBe(false);
    expect(loginSchema.safeParse({ username: "a".repeat(101), password: "x" }).success).toBe(false);
    expect(loginSchema.safeParse({ username: "admin", password: "x".repeat(201) }).success).toBe(false);
  });
});

describe("product validation", () => {
  it("coerces multipart strings and defaults publication to true", () => {
    const result = productInputSchema.parse({
      name: "Paket Nasi",
      category: "catering",
      price: "45000",
      minOrder: "20",
      calories: "680",
      sortOrder: "3",
      isPublished: "false",
    });

    expect(result).toMatchObject({
      name: "Paket Nasi",
      price: 45000,
      minOrder: 20,
      calories: 680,
      sortOrder: 3,
      isPublished: false,
    });
    expect(productInputSchema.parse({ name: "Tanpa status" }).isPublished).toBe(true);
  });

  it("rejects invalid product fields", () => {
    expect(productInputSchema.safeParse({ name: "" }).success).toBe(false);
    expect(productInputSchema.safeParse({ name: "x".repeat(201) }).success).toBe(false);
    expect(productInputSchema.safeParse({ name: "Produk", category: "unlisted" }).success).toBe(false);
    expect(productInputSchema.safeParse({ name: "Produk", price: "-1" }).success).toBe(false);
    expect(productInputSchema.safeParse({ name: "Produk", minOrder: "1.5" }).success).toBe(false);
    expect(productInputSchema.safeParse({ name: "Produk", description: "x".repeat(5001) }).success).toBe(false);
    expect(productInputSchema.safeParse({ name: "Produk", isPublished: "yes" }).success).toBe(false);
  });

  it("validates list query filters", () => {
    expect(productListQuerySchema.parse({})).toEqual({});
    expect(productListQuerySchema.parse({ category: "snack", search: "nastar" })).toEqual({
      category: "snack",
      search: "nastar",
    });
    expect(productListQuerySchema.safeParse({ category: "unlisted" }).success).toBe(false);
    expect(productListQuerySchema.safeParse({ search: "x".repeat(201) }).success).toBe(false);
  });
});

describe("inquiry validation", () => {
  it("accepts a minimal inquiry and coerces quantity", () => {
    const parsed = inquiryInputSchema.parse({ name: "Siti", phone: "081234567", quantity: "3" });
    expect(parsed.quantity).toBe(3);
    expect(inquiryInputSchema.parse({ name: "Budi", phone: "081234567", website: "spam" }).website).toBe("spam");
  });

  it("rejects invalid inquiries, statuses, and list queries", () => {
    expect(inquiryInputSchema.safeParse({ name: "", phone: "081234567" }).success).toBe(false);
    expect(inquiryInputSchema.safeParse({ name: "Siti", phone: "123" }).success).toBe(false);
    expect(inquiryInputSchema.safeParse({ name: "Siti", phone: "081234567", quantity: "-1" }).success).toBe(false);
    expect(inquiryInputSchema.safeParse({ name: "Siti", phone: "081234567", message: "x".repeat(2001) }).success).toBe(false);
    expect(inquiryStatusSchema.safeParse({ status: "contacted" }).success).toBe(true);
    expect(inquiryStatusSchema.safeParse({ status: "unknown" }).success).toBe(false);
    expect(inquiryListQuerySchema.parse({})).toEqual({});
    expect(inquiryListQuerySchema.safeParse({ status: "closed" }).success).toBe(true);
    expect(inquiryListQuerySchema.safeParse({ status: "bad" }).success).toBe(false);
  });
});

describe("content validation", () => {
  it("accepts valid fields, nullable values, and empty URLs", () => {
    expect(contentSchema.parse({})).toEqual({});
    expect(contentSchema.parse({ mapsUrl: "" })).toEqual({ mapsUrl: "" });
    expect(contentSchema.parse({ instagramUrl: null })).toEqual({ instagramUrl: null });
    expect(
      contentSchema.parse({
        businessName: "NurQulbi",
        whatsappNumber: "081234567",
        mapsUrl: "https://maps.google.com/?q=Semarang",
        establishedYear: "1994",
      }),
    ).toMatchObject({ establishedYear: 1994, businessName: "NurQulbi" });
  });

  it("rejects invalid URLs, years, and oversized fields", () => {
    expect(contentSchema.safeParse({ facebookUrl: "not-a-url" }).success).toBe(false);
    expect(contentSchema.safeParse({ establishedYear: "1800" }).success).toBe(false);
    expect(contentSchema.safeParse({ establishedYear: "2200" }).success).toBe(false);
    expect(contentSchema.safeParse({ businessName: "" }).success).toBe(false);
    expect(contentSchema.safeParse({ aboutText: "x".repeat(5001) }).success).toBe(false);
  });
});

describe("other CMS validation", () => {
  it("validates gallery and testimonial payloads", () => {
    expect(galleryInputSchema.parse({ caption: "Foto", sortOrder: "2" })).toEqual({
      caption: "Foto",
      sortOrder: 2,
    });
    expect(galleryInputSchema.safeParse({ caption: "x".repeat(501) }).success).toBe(false);

    expect(
      testimonialInputSchema.parse({
        name: "Siti",
        message: "Enak",
        rating: "5",
        isPublished: "false",
        sortOrder: "1",
      }),
    ).toMatchObject({ rating: 5, isPublished: false, sortOrder: 1 });
    expect(testimonialInputSchema.parse({ name: "Siti", message: "Enak" }).isPublished).toBe(true);
    expect(testimonialInputSchema.safeParse({ name: "Siti", message: "" }).success).toBe(false);
    expect(testimonialInputSchema.safeParse({ name: "Siti", message: "Enak", rating: "0" }).success).toBe(false);
    expect(testimonialInputSchema.safeParse({ name: "Siti", message: "Enak", rating: "6" }).success).toBe(false);
  });

  it("validates timeline, certificate, and FAQ payloads", () => {
    expect(timelineInputSchema.parse({ year: "1994", title: "Berdiri", sortOrder: "1" })).toEqual({
      year: 1994,
      title: "Berdiri",
      description: undefined,
      sortOrder: 1,
    });
    expect(timelineInputSchema.safeParse({ year: "1800", title: "Lama" }).success).toBe(false);
    expect(timelineInputSchema.safeParse({ year: "1994", title: "" }).success).toBe(false);

    expect(
      certificateInputSchema.parse({ title: "Halal", issuedYear: "2024", sortOrder: "2" }),
    ).toMatchObject({ title: "Halal", issuedYear: 2024, sortOrder: 2 });
    expect(certificateInputSchema.safeParse({ title: "" }).success).toBe(false);
    expect(certificateInputSchema.safeParse({ title: "Halal", issuedYear: "2200" }).success).toBe(false);

    expect(faqInputSchema.parse({ question: "Jam buka?", answer: "08.00-17.00", sortOrder: "1" })).toEqual({
      question: "Jam buka?",
      answer: "08.00-17.00",
      sortOrder: 1,
    });
    expect(faqInputSchema.safeParse({ question: "", answer: "Jawaban" }).success).toBe(false);
    expect(faqInputSchema.safeParse({ question: "Tanya", answer: "" }).success).toBe(false);
  });
});
