import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  businessProfile: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  gallery: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  certificate: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  testimonial: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  timelineEvent: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  faqItem: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  deleteUploadByUrl: vi.fn(),
}));

vi.mock("../../src/config/database", () => ({ prisma: mocks }));

vi.mock("../../src/lib/imageStorage", () => ({
  deleteUploadByUrl: mocks.deleteUploadByUrl,
}));

import {
  get as getContent,
  update as updateContent,
  updateOwnerPhoto,
} from "../../src/modules/content/content.service";
import {
  create as createGallery,
  list as listGallery,
  remove as removeGallery,
  update as updateGallery,
} from "../../src/modules/gallery/gallery.service";
import {
  create as createCertificate,
  list as listCertificates,
  remove as removeCertificate,
  update as updateCertificate,
} from "../../src/modules/certificates/certificates.service";
import {
  create as createTestimonial,
  listAll as listAllTestimonials,
  listPublished,
  remove as removeTestimonial,
  update as updateTestimonial,
} from "../../src/modules/testimonials/testimonials.service";
import {
  create as createTimeline,
  list as listTimeline,
  remove as removeTimeline,
  update as updateTimeline,
} from "../../src/modules/timeline/timeline.service";
import {
  create as createFaq,
  list as listFaqs,
  remove as removeFaq,
  update as updateFaq,
} from "../../src/modules/faqs/faqs.service";

const profile = {
  id: "main",
  businessName: "Nur'Qulbi",
  ownerPhotoUrl: "/uploads/owner-lama.webp",
};

const galleryItem = {
  id: "gallery-1",
  imageUrl: "/uploads/galeri-lama.webp",
  caption: "Lama",
  sortOrder: 2,
};

const certificate = {
  id: "certificate-1",
  title: "Sertifikat Halal",
  issuer: "MUI",
  issuedYear: 2024,
  imageUrl: "/uploads/sertifikat-lama.webp",
  sortOrder: 1,
};

const testimonial = {
  id: "testimonial-1",
  name: "Ibu Siti",
  event: "Pernikahan",
  rating: 5,
  message: "Enak",
  photoUrl: "/uploads/testimoni-lama.webp",
  isPublished: true,
  sortOrder: 3,
};

const timelineEvent = {
  id: "timeline-1",
  year: 1994,
  title: "Berdiri",
  description: "Awal usaha",
  sortOrder: 1,
};

const faqItem = {
  id: "faq-1",
  question: "Berapa minimal pesanan?",
  answer: "20 porsi",
  sortOrder: 1,
};

beforeEach(() => {
  for (const group of Object.values(mocks)) {
    if ("mockReset" in group) {
      group.mockReset();
      group.mockResolvedValue(undefined);
    } else {
      for (const mock of Object.values(group)) mock.mockReset();
    }
  }
});

describe("content service", () => {
  it("returns the existing profile or creates the single default record", async () => {
    mocks.businessProfile.findUnique.mockResolvedValueOnce(profile);
    await expect(getContent()).resolves.toEqual(profile);
    expect(mocks.businessProfile.create).not.toHaveBeenCalled();

    mocks.businessProfile.findUnique.mockResolvedValueOnce(null);
    mocks.businessProfile.create.mockResolvedValueOnce({ id: "main" });
    await expect(getContent()).resolves.toEqual({ id: "main" });
    expect(mocks.businessProfile.create).toHaveBeenCalledWith({ data: { id: "main" } });
  });

  it("updates the profile and removes the replaced owner photo", async () => {
    mocks.businessProfile.findUnique.mockResolvedValueOnce(profile);
    mocks.businessProfile.update.mockResolvedValueOnce({
      ...profile,
      ownerPhotoUrl: "/uploads/owner-baru.webp",
    });

    await updateContent({ ownerPhotoUrl: "/uploads/owner-baru.webp" });

    expect(mocks.businessProfile.update).toHaveBeenCalledWith({
      where: { id: "main" },
      data: { ownerPhotoUrl: "/uploads/owner-baru.webp" },
    });
    expect(mocks.deleteUploadByUrl).toHaveBeenCalledWith(profile.ownerPhotoUrl);
  });

  it("does not delete the owner photo when it is unchanged or omitted", async () => {
    mocks.businessProfile.findUnique.mockResolvedValue(profile);
    mocks.businessProfile.update.mockResolvedValue(profile);

    await updateContent({ businessName: "Baru" });
    await updateContent({ ownerPhotoUrl: profile.ownerPhotoUrl });

    expect(mocks.deleteUploadByUrl).not.toHaveBeenCalled();
  });

  it("replaces the owner photo and cleans up the previous upload", async () => {
    mocks.businessProfile.findUnique.mockResolvedValueOnce(profile);
    mocks.businessProfile.update.mockResolvedValueOnce({
      ...profile,
      ownerPhotoUrl: "/uploads/owner-baru.webp",
    });

    const result = await updateOwnerPhoto("owner-baru.webp");

    expect(result.ownerPhotoUrl).toBe("/uploads/owner-baru.webp");
    expect(mocks.deleteUploadByUrl).toHaveBeenCalledWith("/uploads/owner-lama.webp");
  });
});

describe("gallery service", () => {
  it("lists gallery items in display order", async () => {
    mocks.gallery.findMany.mockResolvedValue([galleryItem]);
    await expect(listGallery()).resolves.toEqual([galleryItem]);
    expect(mocks.gallery.findMany).toHaveBeenCalledWith({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
  });

  it("requires an image and creates an item with defaults", async () => {
    await expect(createGallery({}, "")).rejects.toMatchObject({
      statusCode: 400,
      message: "Image file is required",
    });
    expect(mocks.gallery.create).not.toHaveBeenCalled();

    mocks.gallery.create.mockResolvedValueOnce({ id: "gallery-new" });
    await createGallery({}, "baru.webp");
    expect(mocks.gallery.create).toHaveBeenCalledWith({
      data: {
        imageUrl: "/uploads/baru.webp",
        caption: null,
        sortOrder: 0,
      },
    });
  });

  it("updates an item while preserving omitted fields or replacing the image", async () => {
    mocks.gallery.findUnique.mockResolvedValue(galleryItem);
    mocks.gallery.update.mockResolvedValue({ ...galleryItem, caption: "Baru" });

    await updateGallery("gallery-1", { caption: "Baru" });

    expect(mocks.gallery.update).toHaveBeenCalledWith({
      where: { id: "gallery-1" },
      data: {
        caption: "Baru",
        sortOrder: galleryItem.sortOrder,
      },
    });
    expect(mocks.deleteUploadByUrl).not.toHaveBeenCalled();

    await updateGallery("gallery-1", {}, "baru.webp");
    expect(mocks.gallery.update).toHaveBeenLastCalledWith({
      where: { id: "gallery-1" },
      data: {
        caption: galleryItem.caption,
        sortOrder: galleryItem.sortOrder,
        imageUrl: "/uploads/baru.webp",
      },
    });
    expect(mocks.deleteUploadByUrl).toHaveBeenCalledWith(galleryItem.imageUrl);
  });

  it("returns 404 for unknown items and cleans up images on delete", async () => {
    mocks.gallery.findUnique.mockResolvedValue(null);
    await expect(updateGallery("missing", {})).rejects.toMatchObject({ statusCode: 404 });
    await expect(removeGallery("missing")).rejects.toMatchObject({ statusCode: 404 });
    expect(mocks.gallery.delete).not.toHaveBeenCalled();

    mocks.gallery.findUnique.mockResolvedValue(galleryItem);
    await removeGallery("gallery-1");
    expect(mocks.gallery.delete).toHaveBeenCalledWith({ where: { id: "gallery-1" } });
    expect(mocks.deleteUploadByUrl).toHaveBeenCalledWith(galleryItem.imageUrl);
  });
});

describe("certificates service", () => {
  it("lists, creates, updates, and deletes certificates", async () => {
    mocks.certificate.findMany.mockResolvedValue([certificate]);
    await expect(listCertificates()).resolves.toEqual([certificate]);
    expect(mocks.certificate.findMany).toHaveBeenCalledWith({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    await expect(createCertificate({ title: "Sertifikat" }, "")).rejects.toMatchObject({
      statusCode: 400,
    });

    mocks.certificate.create.mockResolvedValue({ id: "certificate-new" });
    await createCertificate({ title: "Sertifikat" }, "sertifikat.webp");
    expect(mocks.certificate.create).toHaveBeenCalledWith({
      data: {
        title: "Sertifikat",
        issuer: null,
        issuedYear: null,
        imageUrl: "/uploads/sertifikat.webp",
        sortOrder: 0,
      },
    });

    mocks.certificate.findUnique.mockResolvedValue(certificate);
    mocks.certificate.update.mockResolvedValue(certificate);
    await updateCertificate("certificate-1", { title: "Sertifikat Baru" }, "baru.webp");
    expect(mocks.certificate.update).toHaveBeenCalledWith({
      where: { id: "certificate-1" },
      data: {
        title: "Sertifikat Baru",
        issuer: null,
        issuedYear: null,
        sortOrder: certificate.sortOrder,
        imageUrl: "/uploads/baru.webp",
      },
    });
    expect(mocks.deleteUploadByUrl).toHaveBeenCalledWith(certificate.imageUrl);

    await removeCertificate("certificate-1");
    expect(mocks.certificate.delete).toHaveBeenCalledWith({
      where: { id: "certificate-1" },
    });
  });

  it("returns 404 when updating or deleting a missing certificate", async () => {
    mocks.certificate.findUnique.mockResolvedValue(null);
    await expect(updateCertificate("missing", { title: "X" })).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(removeCertificate("missing")).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe("testimonials service", () => {
  it("lists published testimonials separately from the admin list", async () => {
    mocks.testimonial.findMany.mockResolvedValue([testimonial]);

    await listPublished();
    expect(mocks.testimonial.findMany).toHaveBeenNthCalledWith(1, {
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    await listAllTestimonials();
    expect(mocks.testimonial.findMany).toHaveBeenNthCalledWith(2, {
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
  });

  it("creates a testimonial with defaults and optional photo", async () => {
    mocks.testimonial.create.mockResolvedValue({ id: "testimonial-new" });
    await createTestimonial(
      { name: "Budi", message: "Mantap", isPublished: true },
      "foto.webp",
    );

    expect(mocks.testimonial.create).toHaveBeenCalledWith({
      data: {
        name: "Budi",
        event: null,
        rating: 5,
        message: "Mantap",
        photoUrl: "/uploads/foto.webp",
        isPublished: true,
        sortOrder: 0,
      },
    });
  });

  it("updates or removes a testimonial and cleans up replaced photos", async () => {
    mocks.testimonial.findUnique.mockResolvedValue(testimonial);
    mocks.testimonial.update.mockResolvedValue(testimonial);

    await updateTestimonial(
      "testimonial-1",
      { name: "Ibu Siti", message: "Sangat enak", isPublished: false },
      "baru.webp",
    );

    expect(mocks.testimonial.update).toHaveBeenCalledWith({
      where: { id: "testimonial-1" },
      data: {
        name: "Ibu Siti",
        event: null,
        rating: testimonial.rating,
        message: "Sangat enak",
        isPublished: false,
        sortOrder: testimonial.sortOrder,
        photoUrl: "/uploads/baru.webp",
      },
    });
    expect(mocks.deleteUploadByUrl).toHaveBeenCalledWith(testimonial.photoUrl);

    await removeTestimonial("testimonial-1");
    expect(mocks.testimonial.delete).toHaveBeenCalledWith({
      where: { id: "testimonial-1" },
    });
  });

  it("returns 404 for missing testimonials", async () => {
    mocks.testimonial.findUnique.mockResolvedValue(null);
    await expect(
      updateTestimonial("missing", { name: "A", message: "B", isPublished: true }),
    ).rejects.toMatchObject({ statusCode: 404 });
    await expect(removeTestimonial("missing")).rejects.toMatchObject({ statusCode: 404 });
  });
});

describe("timeline and FAQ services", () => {
  it("lists timeline events and creates defaults", async () => {
    mocks.timelineEvent.findMany.mockResolvedValue([timelineEvent]);
    await expect(listTimeline()).resolves.toEqual([timelineEvent]);
    expect(mocks.timelineEvent.findMany).toHaveBeenCalledWith({
      orderBy: [{ sortOrder: "asc" }, { year: "asc" }],
    });

    mocks.timelineEvent.create.mockResolvedValue({ id: "timeline-new" });
    await createTimeline({ year: 2020, title: "Ekspansi" });
    expect(mocks.timelineEvent.create).toHaveBeenCalledWith({
      data: {
        year: 2020,
        title: "Ekspansi",
        description: null,
        sortOrder: 0,
      },
    });
  });

  it("updates timeline events and maps missing records to 404", async () => {
    mocks.timelineEvent.findUnique.mockResolvedValue(timelineEvent);
    mocks.timelineEvent.update.mockResolvedValue(timelineEvent);

    await updateTimeline("timeline-1", { year: 2000, title: "Baru" });
    expect(mocks.timelineEvent.update).toHaveBeenCalledWith({
      where: { id: "timeline-1" },
      data: {
        year: 2000,
        title: "Baru",
        description: null,
        sortOrder: timelineEvent.sortOrder,
      },
    });

    mocks.timelineEvent.findUnique.mockResolvedValue(null);
    await expect(
      updateTimeline("missing", { year: 2000, title: "Baru" }),
    ).rejects.toMatchObject({ statusCode: 404 });
    await expect(removeTimeline("missing")).rejects.toMatchObject({ statusCode: 404 });
  });

  it("removes timeline events", async () => {
    mocks.timelineEvent.findUnique.mockResolvedValue(timelineEvent);
    await removeTimeline("timeline-1");
    expect(mocks.timelineEvent.delete).toHaveBeenCalledWith({
      where: { id: "timeline-1" },
    });
  });

  it("lists, creates, updates, and removes FAQs", async () => {
    mocks.faqItem.findMany.mockResolvedValue([faqItem]);
    await expect(listFaqs()).resolves.toEqual([faqItem]);
    expect(mocks.faqItem.findMany).toHaveBeenCalledWith({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });

    mocks.faqItem.create.mockResolvedValue({ id: "faq-new" });
    await createFaq({ question: "Q", answer: "A" });
    expect(mocks.faqItem.create).toHaveBeenCalledWith({
      data: { question: "Q", answer: "A", sortOrder: 0 },
    });

    mocks.faqItem.findUnique.mockResolvedValue(faqItem);
    mocks.faqItem.update.mockResolvedValue(faqItem);
    await updateFaq("faq-1", { question: "Q2", answer: "A2" });
    expect(mocks.faqItem.update).toHaveBeenCalledWith({
      where: { id: "faq-1" },
      data: {
        question: "Q2",
        answer: "A2",
        sortOrder: faqItem.sortOrder,
      },
    });

    await removeFaq("faq-1");
    expect(mocks.faqItem.delete).toHaveBeenCalledWith({ where: { id: "faq-1" } });
  });

  it("returns 404 for missing FAQs", async () => {
    mocks.faqItem.findUnique.mockResolvedValue(null);
    await expect(
      updateFaq("missing", { question: "Q", answer: "A" }),
    ).rejects.toMatchObject({ statusCode: 404 });
    await expect(removeFaq("missing")).rejects.toMatchObject({ statusCode: 404 });
  });
});
