import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { signToken } from "../../src/lib/jwt";
import { ApiError } from "../../src/shared/utils/ApiError";

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  requestPasswordReset: vi.fn(),
  verifyPasswordResetCode: vi.fn(),
  confirmPasswordReset: vi.fn(),
  changePassword: vi.fn(),
  listPublished: vi.fn(),
  listAll: vi.fn(),
  getBySlug: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  saveOptimizedImage: vi.fn(),
  deleteUploadFiles: vi.fn(),
}));

const cmsMocks = vi.hoisted(() => ({
  content: {
    get: vi.fn(),
    update: vi.fn(),
    updateOwnerPhoto: vi.fn(),
  },
  gallery: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
  certificates: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
  testimonials: {
    listPublished: vi.fn(),
    listAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
  timeline: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
  faqs: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

vi.mock("../../src/modules/auth/auth.service", () => ({
  login: mocks.login,
  requestPasswordReset: mocks.requestPasswordReset,
  verifyPasswordResetCode: mocks.verifyPasswordResetCode,
  confirmPasswordReset: mocks.confirmPasswordReset,
  changePassword: mocks.changePassword,
}));

vi.mock("../../src/modules/products/products.service", () => ({
  listPublished: mocks.listPublished,
  listAll: mocks.listAll,
  getBySlug: mocks.getBySlug,
  create: mocks.create,
  update: mocks.update,
  remove: mocks.remove,
}));

vi.mock("../../src/modules/content/content.service", () => cmsMocks.content);
vi.mock("../../src/modules/gallery/gallery.service", () => cmsMocks.gallery);
vi.mock("../../src/modules/certificates/certificates.service", () => cmsMocks.certificates);
vi.mock("../../src/modules/testimonials/testimonials.service", () => cmsMocks.testimonials);
vi.mock("../../src/modules/timeline/timeline.service", () => cmsMocks.timeline);
vi.mock("../../src/modules/faqs/faqs.service", () => cmsMocks.faqs);

vi.mock("../../src/lib/imageStorage", () => ({
  uploadRoot: "test-uploads",
  saveOptimizedImage: mocks.saveOptimizedImage,
  deleteUploadFiles: mocks.deleteUploadFiles,
  deleteUploadByUrl: vi.fn(),
}));

import { createApp } from "../../src/app";

const app = createApp();
const adminToken = signToken({ id: "admin-1", username: "admin" });
let ipSequence = 1;

function makeClient() {
  const ip = `198.51.${Math.floor(ipSequence / 250) % 250}.${(ipSequence++ % 250) + 1}`;
  return {
    get: (path: string) => request(app).get(path).set("X-Forwarded-For", ip),
    post: (path: string) => request(app).post(path).set("X-Forwarded-For", ip),
    put: (path: string) => request(app).put(path).set("X-Forwarded-For", ip),
    delete: (path: string) => request(app).delete(path).set("X-Forwarded-For", ip),
  };
}

const productResponse = {
  id: "product-1",
  name: "Paket Nasi",
  slug: "paket-nasi",
  category: "catering",
  price: 25000,
  description: "Enak",
  minOrder: 20,
  imageUrl: null,
  sortOrder: 1,
  isPublished: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const contentResponse = {
  id: "main",
  businessName: "Nur'Qulbi Catering",
  ownerPhotoUrl: null,
};
const galleryResponse = {
  id: "gallery-1",
  imageUrl: "/uploads/galeri.webp",
  caption: "Acara keluarga",
  sortOrder: 1,
};
const certificateResponse = {
  id: "certificate-1",
  title: "Sertifikat Halal",
  issuer: "MUI",
  issuedYear: 2024,
  imageUrl: "/uploads/sertifikat.webp",
  sortOrder: 1,
};
const testimonialResponse = {
  id: "testimonial-1",
  name: "Ibu Siti",
  message: "Enak",
  event: null,
  rating: 5,
  photoUrl: null,
  isPublished: true,
  sortOrder: 0,
};
const timelineResponse = {
  id: "timeline-1",
  year: 1994,
  title: "Berdiri",
  description: null,
  sortOrder: 1,
};
const faqResponse = {
  id: "faq-1",
  question: "Minimal pesanan?",
  answer: "20 porsi",
  sortOrder: 1,
};

function mockDefaults() {
  for (const mock of Object.values(mocks)) mock.mockReset();
  for (const group of Object.values(cmsMocks)) {
    for (const mock of Object.values(group)) mock.mockReset();
  }
  cmsMocks.content.get.mockResolvedValue(contentResponse);
  cmsMocks.content.update.mockResolvedValue(contentResponse);
  cmsMocks.content.updateOwnerPhoto.mockResolvedValue(contentResponse);
  cmsMocks.gallery.list.mockResolvedValue([galleryResponse]);
  cmsMocks.gallery.create.mockResolvedValue(galleryResponse);
  cmsMocks.gallery.update.mockResolvedValue(galleryResponse);
  cmsMocks.gallery.remove.mockResolvedValue(undefined);
  cmsMocks.certificates.list.mockResolvedValue([certificateResponse]);
  cmsMocks.certificates.create.mockResolvedValue(certificateResponse);
  cmsMocks.certificates.update.mockResolvedValue(certificateResponse);
  cmsMocks.certificates.remove.mockResolvedValue(undefined);
  cmsMocks.testimonials.listPublished.mockResolvedValue([testimonialResponse]);
  cmsMocks.testimonials.listAll.mockResolvedValue([testimonialResponse]);
  cmsMocks.testimonials.create.mockResolvedValue(testimonialResponse);
  cmsMocks.testimonials.update.mockResolvedValue(testimonialResponse);
  cmsMocks.testimonials.remove.mockResolvedValue(undefined);
  cmsMocks.timeline.list.mockResolvedValue([timelineResponse]);
  cmsMocks.timeline.create.mockResolvedValue(timelineResponse);
  cmsMocks.timeline.update.mockResolvedValue(timelineResponse);
  cmsMocks.timeline.remove.mockResolvedValue(undefined);
  cmsMocks.faqs.list.mockResolvedValue([faqResponse]);
  cmsMocks.faqs.create.mockResolvedValue(faqResponse);
  cmsMocks.faqs.update.mockResolvedValue(faqResponse);
  cmsMocks.faqs.remove.mockResolvedValue(undefined);
  mocks.login.mockResolvedValue({
    token: "signed-token",
    user: { id: "admin-1", username: "admin" },
  });
  mocks.requestPasswordReset.mockResolvedValue({ sent: true });
  mocks.verifyPasswordResetCode.mockResolvedValue({ valid: true });
  mocks.confirmPasswordReset.mockResolvedValue({ reset: true });
  mocks.changePassword.mockResolvedValue({ changed: true });
  mocks.listPublished.mockResolvedValue([productResponse]);
  mocks.listAll.mockResolvedValue([productResponse]);
  mocks.getBySlug.mockResolvedValue(productResponse);
  mocks.create.mockResolvedValue(productResponse);
  mocks.update.mockResolvedValue(productResponse);
  mocks.remove.mockResolvedValue(undefined);
  mocks.saveOptimizedImage.mockResolvedValue({
    filename: "saved.webp",
    path: "test-uploads/saved.webp",
    size: 123,
    files: ["saved.webp"],
  });
  mocks.deleteUploadFiles.mockResolvedValue(undefined);
}

beforeEach(() => {
  mockDefaults();
});

describe("API contract: health, middleware, and CORS", () => {
  it("returns health status with no-store caching", async () => {
    const client = makeClient();
    const res = await client.get("/api/health");

    expect(res.status).toBe(200);
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(res.body).toMatchObject({ success: true, data: { status: "ok" } });
    expect(typeof res.body.data.uptime).toBe("number");
  });

  it("returns a 400 error envelope for malformed JSON payloads", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{broken");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      success: false,
      message: "Invalid JSON payload",
    });
  });

  it("sets security headers and allows only configured origins", async () => {
    const client = makeClient();

    const allowed = await client.get("/api/health").set("Origin", "http://localhost:3000");
    expect(allowed.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
    expect(allowed.headers["x-content-type-options"]).toBe("nosniff");
    expect(allowed.headers).toHaveProperty("x-frame-options");

    const blocked = await client.get("/api/health").set("Origin", "https://evil.example");
    expect(blocked.headers["access-control-allow-origin"]).toBeUndefined();

    const preflight = await request(app)
      .options("/api/products")
      .set("Origin", "http://localhost:3000")
      .set("Access-Control-Request-Method", "POST");
    expect(preflight.status).toBe(204);
    expect(preflight.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
  });

  it("returns a standard 404 envelope for unknown routes and does not mount inquiries", async () => {
    const client = makeClient();

    const missing = await client.get("/api/does-not-exist");
    expect(missing.status).toBe(404);
    expect(missing.body).toMatchObject({
      success: false,
      message: expect.stringContaining("Route not found"),
    });

    const inquiry = await client.post("/api/inquiries").send({ name: "Siti", phone: "081234567" });
    expect(inquiry.status).toBe(404);
  });
});

describe("API contract: authentication", () => {
  it("logs in with valid credentials and rejects invalid payloads", async () => {
    const client = makeClient();

    const success = await client.post("/api/auth/login").send({
      username: "admin",
      password: "secret",
    });
    expect(success.status).toBe(200);
    expect(success.body).toMatchObject({
      success: true,
      data: { token: "signed-token", user: { id: "admin-1", username: "admin" } },
    });
    expect(mocks.login).toHaveBeenCalledWith({ username: "admin", password: "secret" });

    const invalid = await client.post("/api/auth/login").send({ username: "admin" });
    expect(invalid.status).toBe(400);
    expect(invalid.body).toMatchObject({ success: false, message: "Username and password are required" });
    expect(mocks.login).toHaveBeenCalledTimes(1);
  });

  it("maps invalid credentials to 401 and transport failures to 500", async () => {
    const client = makeClient();

    mocks.login.mockRejectedValueOnce(ApiError.unauthorized("Invalid username or password"));
    const unauthorized = await client.post("/api/auth/login").send({
      username: "admin",
      password: "wrong",
    });
    expect(unauthorized.status).toBe(401);
    expect(unauthorized.body).toMatchObject({
      success: false,
      message: "Invalid username or password",
    });

    mocks.login.mockRejectedValueOnce(new Error("database timeout"));
    const failed = await client.post("/api/auth/login").send({
      username: "admin",
      password: "secret",
    });
    expect(failed.status).toBe(500);
    expect(failed.body).toEqual({ success: false, message: "Internal server error" });
  });

  it("protects /auth/me and returns the session user for a valid token", async () => {
    const client = makeClient();

    const missing = await client.get("/api/auth/me");
    expect(missing.status).toBe(401);
    expect(missing.body).toMatchObject({ success: false });

    const invalid = await client.get("/api/auth/me").set("Authorization", "Bearer invalid");
    expect(invalid.status).toBe(401);

    const valid = await client.get("/api/auth/me").set("Authorization", `Bearer ${adminToken}`);
    expect(valid.status).toBe(200);
    expect(valid.body).toMatchObject({
      success: true,
      data: { user: { id: "admin-1", username: "admin" } },
    });
  });

  it("accepts logout and exposes the reset-request contract", async () => {
    const client = makeClient();

    const logout = await client.post("/api/auth/logout");
    expect(logout.status).toBe(200);
    expect(logout.body).toMatchObject({ success: true, data: { loggedOut: true } });

    const requested = await client.post("/api/auth/reset-request");
    expect(requested.status).toBe(200);
    expect(requested.body).toMatchObject({ success: true, data: { sent: true } });

    mocks.requestPasswordReset.mockRejectedValueOnce(
      ApiError.serviceUnavailable("Password reset email is not configured"),
    );
    const unavailable = await client.post("/api/auth/reset-request");
    expect(unavailable.status).toBe(503);
    expect(unavailable.body).toMatchObject({
      success: false,
      message: "Password reset email is not configured",
    });
  });

  it("validates reset verification and confirmation payloads", async () => {
    const client = makeClient();

    const badVerify = await client.post("/api/auth/reset-verify").send({ code: "123" });
    expect(badVerify.status).toBe(400);
    expect(mocks.verifyPasswordResetCode).not.toHaveBeenCalled();

    const verify = await client.post("/api/auth/reset-verify").send({ code: "123456" });
    expect(verify.status).toBe(200);
    expect(verify.body).toMatchObject({ success: true, data: { valid: true } });

    const badConfirm = await client.post("/api/auth/reset-confirm").send({
      code: "123456",
      newPassword: "short",
    });
    expect(badConfirm.status).toBe(400);
    expect(mocks.confirmPasswordReset).not.toHaveBeenCalled();

    const confirm = await client.post("/api/auth/reset-confirm").send({
      code: "123456",
      newPassword: "new-password-123",
    });
    expect(confirm.status).toBe(200);
    expect(confirm.body).toMatchObject({ success: true, data: { reset: true } });

    mocks.confirmPasswordReset.mockRejectedValueOnce(
      ApiError.badRequest("Invalid or expired reset code"),
    );
    const expired = await client.post("/api/auth/reset-confirm").send({
      code: "123456",
      newPassword: "new-password-123",
    });
    expect(expired.status).toBe(400);
  });

  it("requires auth and validates body for change-password", async () => {
    const client = makeClient();

    const missingAuth = await client.post("/api/auth/change-password").send({
      currentPassword: "old-password",
      newPassword: "new-password-123",
    });
    expect(missingAuth.status).toBe(401);
    expect(mocks.changePassword).not.toHaveBeenCalled();

    const invalid = await client
      .post("/api/auth/change-password")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ currentPassword: "old-password", newPassword: "short" });
    expect(invalid.status).toBe(400);

    const success = await client
      .post("/api/auth/change-password")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ currentPassword: "old-password", newPassword: "new-password-123" });
    expect(success.status).toBe(200);
    expect(success.body).toMatchObject({ success: true, data: { changed: true } });
    expect(mocks.changePassword).toHaveBeenCalledWith({
      currentPassword: "old-password",
      newPassword: "new-password-123",
    });
  });

  it("rate-limits repeated login attempts with a standard 429 envelope", async () => {
    const client = makeClient();
    const results: number[] = [];

    for (let attempt = 0; attempt < 11; attempt += 1) {
      const res = await client.post("/api/auth/login").send({
        username: "admin",
        password: "secret",
      });
      results.push(res.status);
      if (res.status === 429) {
        expect(res.body).toMatchObject({ success: false, message: expect.any(String) });
      }
    }

    expect(results.slice(0, 10).every((status) => status === 200)).toBe(true);
    expect(results[10]).toBe(429);
    expect(mocks.login).toHaveBeenCalledTimes(10);
  });
});

describe("API contract: products and uploads", () => {
  it("serves public product lists with cache headers and forwards filters", async () => {
    const client = makeClient();
    const res = await client.get("/api/products?category=snack&search=nastar");

    expect(res.status).toBe(200);
    expect(res.headers["cache-control"]).toBe(
      "public, max-age=0, s-maxage=30, stale-while-revalidate=60",
    );
    expect(res.body).toMatchObject({
      success: true,
      data: [expect.objectContaining({ id: "product-1", slug: "paket-nasi" })],
    });
    expect(mocks.listPublished).toHaveBeenCalledWith({
      category: "snack",
      search: "nastar",
    });
  });

  it("maps list validation errors and service timeouts to standard envelopes", async () => {
    const client = makeClient();

    mocks.listPublished.mockRejectedValueOnce(ApiError.badRequest("Invalid query"));
    const invalid = await client.get("/api/products?category=unlisted");
    expect(invalid.status).toBe(400);
    expect(invalid.body).toMatchObject({ success: false, message: "Invalid query" });

    mocks.listPublished.mockRejectedValueOnce(new Error("ETIMEDOUT"));
    const timeout = await client.get("/api/products");
    expect(timeout.status).toBe(500);
    expect(timeout.body).toEqual({ success: false, message: "Internal server error" });
  });

  it("returns product detail and maps missing products to 404", async () => {
    const client = makeClient();

    const found = await client.get("/api/products/paket-nasi");
    expect(found.status).toBe(200);
    expect(found.body.data).toMatchObject({ slug: "paket-nasi" });
    expect(mocks.getBySlug).toHaveBeenCalledWith("paket-nasi");

    mocks.getBySlug.mockRejectedValueOnce(ApiError.notFound("Product not found"));
    const missing = await client.get("/api/products/tidak-ada");
    expect(missing.status).toBe(404);
    expect(missing.body).toMatchObject({ success: false, message: "Product not found" });
  });

  it("exposes catalog version and protects the admin product list", async () => {
    const client = makeClient();

    const version = await client.get("/api/products/catalog-version");
    expect(version.status).toBe(200);
    expect(typeof version.body.data.updatedAt).toBe("number");

    const unauthorized = await client.get("/api/products/admin/list");
    expect(unauthorized.status).toBe(401);
    expect(mocks.listAll).not.toHaveBeenCalled();

    const authorized = await client
      .get("/api/products/admin/list")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(authorized.status).toBe(200);
    expect(authorized.headers["cache-control"] ?? "").not.toContain("public");
    expect(mocks.listAll).toHaveBeenCalledOnce();
  });

  it("creates a product from JSON or multipart and validates input", async () => {
    const client = makeClient();

    const unauthorized = await client.post("/api/products").send({ name: "Paket" });
    expect(unauthorized.status).toBe(401);
    expect(mocks.create).not.toHaveBeenCalled();

    const invalid = await client
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "" });
    expect(invalid.status).toBe(400);
    expect(mocks.create).not.toHaveBeenCalled();

    const created = await client
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Paket", category: "snack", price: "5000", isPublished: "false" });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      success: true,
      message: "Product created",
      data: { id: "product-1" },
    });
    expect(mocks.create).toHaveBeenCalledWith(
      { name: "Paket", category: "snack", price: 5000, isPublished: false },
      undefined,
    );

    const multipart = await client
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("name", "Paket Upload")
      .field("category", "snack")
      .field("isPublished", "true")
      .attach("image", Buffer.from("fake-png"), { filename: "foto.png", contentType: "image/png" });
    expect(multipart.status).toBe(201);
    expect(mocks.saveOptimizedImage).toHaveBeenCalledWith(Buffer.from("fake-png"), "foto.png");
    expect(mocks.create).toHaveBeenLastCalledWith(
      { name: "Paket Upload", category: "snack", isPublished: true },
      "saved.webp",
    );
  });

  it("rejects unsupported or oversized uploads before reaching the service", async () => {
    const client = makeClient();

    const badType = await client
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .attach("image", Buffer.from("gif"), { filename: "bad.gif", contentType: "image/gif" });
    expect(badType.status).toBe(400);
    expect(badType.body).toMatchObject({
      success: false,
      message: "Only JPEG, PNG, or WebP images are allowed",
    });

    const tooLarge = await client
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .attach("image", Buffer.alloc(5 * 1024 * 1024 + 1), {
        filename: "besar.png",
        contentType: "image/png",
      });
    expect(tooLarge.status).toBe(400);
    expect(tooLarge.body).toMatchObject({
      success: false,
      message: "Image must be smaller than 5MB",
    });
    expect(mocks.saveOptimizedImage).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("updates and deletes products with auth, validation, and 404 mapping", async () => {
    const client = makeClient();

    const missingAuth = await client.put("/api/products/product-1").send({ name: "Baru" });
    expect(missingAuth.status).toBe(401);

    const invalid = await client
      .put("/api/products/product-1")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "" });
    expect(invalid.status).toBe(400);
    expect(mocks.update).not.toHaveBeenCalled();

    const updated = await client
      .put("/api/products/product-1")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Baru", price: "30000" });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ success: true, message: "Product updated" });
    expect(mocks.update).toHaveBeenCalledWith(
      "product-1",
      { name: "Baru", price: 30000, isPublished: true },
      undefined,
    );

    mocks.update.mockRejectedValueOnce(ApiError.notFound("Product not found"));
    const missing = await client
      .put("/api/products/missing")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: "Baru" });
    expect(missing.status).toBe(404);

    const halfDeleted = await client
      .delete("/api/products/product-1")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(halfDeleted.status).toBe(204);
    expect(halfDeleted.text).toBe("");
    expect(mocks.remove).toHaveBeenCalledWith("product-1");

    mocks.remove.mockRejectedValueOnce(ApiError.notFound("Product not found"));
    const deleteMissing = await client
      .delete("/api/products/missing")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(deleteMissing.status).toBe(404);
  });
});

const PUBLIC_CACHE = "public, max-age=0, s-maxage=30, stale-while-revalidate=60";

describe("API contract: content, gallery, and certificates", () => {
  it("serves content with cache headers and protects validated updates and owner photo uploads", async () => {
    const client = makeClient();

    const found = await client.get("/api/content");
    expect(found.status).toBe(200);
    expect(found.headers["cache-control"]).toBe(PUBLIC_CACHE);
    expect(cmsMocks.content.get).toHaveBeenCalledOnce();

    const unauthorized = await client.put("/api/content").send({ businessName: "Baru" });
    expect(unauthorized.status).toBe(401);
    expect(cmsMocks.content.update).not.toHaveBeenCalled();

    const invalid = await client
      .put("/api/content")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ mapsUrl: "not-a-url" });
    expect(invalid.status).toBe(400);
    expect(invalid.body).toMatchObject({ success: false, message: "Invalid content data" });
    expect(cmsMocks.content.update).not.toHaveBeenCalled();

    const updated = await client
      .put("/api/content")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        businessName: "Nur'Qulbi Baru",
        establishedYear: "2000",
        mapsUrl: "https://maps.google.com/?q=Semarang",
      });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({
      success: true,
      message: "Content updated",
      data: { id: "main" },
    });
    expect(cmsMocks.content.update).toHaveBeenCalledWith({
      businessName: "Nur'Qulbi Baru",
      establishedYear: 2000,
      mapsUrl: "https://maps.google.com/?q=Semarang",
    });

    const missingPhoto = await client
      .post("/api/content/owner-photo")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(missingPhoto.status).toBe(400);
    expect(missingPhoto.body).toMatchObject({
      success: false,
      message: "Image file is required",
    });

    const uploaded = await client
      .post("/api/content/owner-photo")
      .set("Authorization", `Bearer ${adminToken}`)
      .attach("image", Buffer.from("fake-owner"), {
        filename: "owner.png",
        contentType: "image/png",
      });
    expect(uploaded.status).toBe(200);
    expect(uploaded.body).toMatchObject({
      success: true,
      message: "Owner photo updated",
      data: { id: "main" },
    });
    expect(mocks.saveOptimizedImage).toHaveBeenCalledWith(Buffer.from("fake-owner"), "owner.png");
    expect(cmsMocks.content.updateOwnerPhoto).toHaveBeenCalledWith("saved.webp");
  });

  it("handles gallery list, protected CRUD, multipart validation, and 404 mapping", async () => {
    const client = makeClient();

    const list = await client.get("/api/gallery");
    expect(list.status).toBe(200);
    expect(list.headers["cache-control"]).toBe(PUBLIC_CACHE);
    expect(cmsMocks.gallery.list).toHaveBeenCalledOnce();

    const unauthorized = await client.post("/api/gallery").field("caption", "Acara");
    expect(unauthorized.status).toBe(401);
    expect(cmsMocks.gallery.create).not.toHaveBeenCalled();

    const noFile = await client
      .post("/api/gallery")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("caption", "Acara");
    expect(noFile.status).toBe(400);
    expect(noFile.body).toMatchObject({ success: false, message: "Image file is required" });
    expect(cmsMocks.gallery.create).not.toHaveBeenCalled();

    const invalid = await client
      .post("/api/gallery")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("caption", "x".repeat(501))
      .attach("image", Buffer.from("fake-gallery"), {
        filename: "galeri.png",
        contentType: "image/png",
      });
    expect(invalid.status).toBe(400);
    expect(invalid.body).toMatchObject({ success: false, message: "Invalid gallery data" });
    expect(cmsMocks.gallery.create).not.toHaveBeenCalled();

    const created = await client
      .post("/api/gallery")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("caption", "Acara keluarga")
      .field("sortOrder", "2")
      .attach("image", Buffer.from("fake-gallery"), {
        filename: "galeri.png",
        contentType: "image/png",
      });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      success: true,
      message: "Gallery item created",
      data: { id: "gallery-1" },
    });
    expect(cmsMocks.gallery.create).toHaveBeenCalledWith(
      { caption: "Acara keluarga", sortOrder: 2 },
      "saved.webp",
    );

    const updated = await client
      .put("/api/gallery/gallery-1")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("caption", "Keterangan baru");
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ success: true, message: "Gallery item updated" });
    expect(cmsMocks.gallery.update).toHaveBeenCalledWith(
      "gallery-1",
      { caption: "Keterangan baru" },
      undefined,
    );

    cmsMocks.gallery.remove.mockRejectedValueOnce(ApiError.notFound("Gallery item not found"));
    const missing = await client
      .delete("/api/gallery/missing")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(missing.status).toBe(404);

    const removed = await client
      .delete("/api/gallery/gallery-1")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(removed.status).toBe(204);
    expect(removed.text).toBe("");
    expect(cmsMocks.gallery.remove).toHaveBeenCalledWith("gallery-1");
  });

  it("handles certificate lists, required images, validation, and CRUD", async () => {
    const client = makeClient();

    const list = await client.get("/api/certificates");
    expect(list.status).toBe(200);
    expect(list.headers["cache-control"]).toBe(PUBLIC_CACHE);
    expect(cmsMocks.certificates.list).toHaveBeenCalledOnce();

    const unauthorized = await client.post("/api/certificates").field("title", "Sertifikat");
    expect(unauthorized.status).toBe(401);

    const invalid = await client
      .post("/api/certificates")
      .set("Authorization", `Bearer ${adminToken}`)
      .attach("image", Buffer.from("fake-certificate"), {
        filename: "sertifikat.png",
        contentType: "image/png",
      });
    expect(invalid.status).toBe(400);
    expect(invalid.body).toMatchObject({
      success: false,
      message: "Invalid certificate data",
    });
    expect(cmsMocks.certificates.create).not.toHaveBeenCalled();

    const noImage = await client
      .post("/api/certificates")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("title", "Sertifikat Halal");
    expect(noImage.status).toBe(400);
    expect(noImage.body).toMatchObject({ success: false, message: "Image file is required" });
    expect(cmsMocks.certificates.create).not.toHaveBeenCalled();

    const created = await client
      .post("/api/certificates")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("title", "Sertifikat Halal")
      .field("issuer", "MUI")
      .field("issuedYear", "2024")
      .attach("image", Buffer.from("fake-certificate"), {
        filename: "sertifikat.png",
        contentType: "image/png",
      });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      success: true,
      message: "Certificate created",
      data: { id: "certificate-1" },
    });
    expect(cmsMocks.certificates.create).toHaveBeenCalledWith(
      { title: "Sertifikat Halal", issuer: "MUI", issuedYear: 2024 },
      "saved.webp",
    );

    const updated = await client
      .put("/api/certificates/certificate-1")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("title", "Sertifikat Baru");
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ success: true, message: "Certificate updated" });
    expect(cmsMocks.certificates.update).toHaveBeenCalledWith(
      "certificate-1",
      { title: "Sertifikat Baru" },
      undefined,
    );

    const removed = await client
      .delete("/api/certificates/certificate-1")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(removed.status).toBe(204);
    expect(cmsMocks.certificates.remove).toHaveBeenCalledWith("certificate-1");
  });
});

describe("API contract: timeline, FAQs, and testimonials", () => {
  it("validates and protects timeline CRUD with cache headers on public reads", async () => {
    const client = makeClient();

    const list = await client.get("/api/timeline");
    expect(list.status).toBe(200);
    expect(list.headers["cache-control"]).toBe(PUBLIC_CACHE);
    expect(cmsMocks.timeline.list).toHaveBeenCalledOnce();

    const unauthorized = await client.post("/api/timeline").send({ year: 2000, title: "Acara" });
    expect(unauthorized.status).toBe(401);

    const invalid = await client
      .post("/api/timeline")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ year: 1800, title: "" });
    expect(invalid.status).toBe(400);
    expect(invalid.body).toMatchObject({ success: false, message: "Invalid timeline data" });
    expect(cmsMocks.timeline.create).not.toHaveBeenCalled();

    const created = await client
      .post("/api/timeline")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ year: "2000", title: "Ekspansi", description: "Cabang baru" });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      success: true,
      message: "Timeline event created",
      data: { id: "timeline-1" },
    });
    expect(cmsMocks.timeline.create).toHaveBeenCalledWith({
      year: 2000,
      title: "Ekspansi",
      description: "Cabang baru",
    });

    const updated = await client
      .put("/api/timeline/timeline-1")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ year: "2001", title: "Diperbarui" });
    expect(updated.status).toBe(200);
    expect(cmsMocks.timeline.update).toHaveBeenCalledWith("timeline-1", {
      year: 2001,
      title: "Diperbarui",
    });

    cmsMocks.timeline.remove.mockRejectedValueOnce(ApiError.notFound("Timeline event not found"));
    const missing = await client
      .delete("/api/timeline/missing")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(missing.status).toBe(404);

    const removed = await client
      .delete("/api/timeline/timeline-1")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(removed.status).toBe(204);
    expect(cmsMocks.timeline.remove).toHaveBeenCalledWith("timeline-1");
  });

  it("validates and protects FAQ CRUD with cache headers on public reads", async () => {
    const client = makeClient();

    const list = await client.get("/api/faqs");
    expect(list.status).toBe(200);
    expect(list.headers["cache-control"]).toBe(PUBLIC_CACHE);
    expect(cmsMocks.faqs.list).toHaveBeenCalledOnce();

    const unauthorized = await client.post("/api/faqs").send({ question: "Q", answer: "A" });
    expect(unauthorized.status).toBe(401);

    const invalid = await client
      .post("/api/faqs")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ question: "", answer: "" });
    expect(invalid.status).toBe(400);
    expect(invalid.body).toMatchObject({ success: false, message: "Invalid FAQ data" });
    expect(cmsMocks.faqs.create).not.toHaveBeenCalled();

    const created = await client
      .post("/api/faqs")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ question: "Minimal pesanan?", answer: "20 porsi" });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      success: true,
      message: "FAQ created",
      data: { id: "faq-1" },
    });
    expect(cmsMocks.faqs.create).toHaveBeenCalledWith({
      question: "Minimal pesanan?",
      answer: "20 porsi",
    });

    const updated = await client
      .put("/api/faqs/faq-1")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ question: "Baru?", answer: "Ya" });
    expect(updated.status).toBe(200);
    expect(cmsMocks.faqs.update).toHaveBeenCalledWith("faq-1", {
      question: "Baru?",
      answer: "Ya",
    });

    const removed = await client
      .delete("/api/faqs/faq-1")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(removed.status).toBe(204);
    expect(cmsMocks.faqs.remove).toHaveBeenCalledWith("faq-1");
  });

  it("separates public and admin testimonial lists without public caching admin data", async () => {
    const client = makeClient();

    const published = await client.get("/api/testimonials");
    expect(published.status).toBe(200);
    expect(published.headers["cache-control"]).toBe(PUBLIC_CACHE);
    expect(cmsMocks.testimonials.listPublished).toHaveBeenCalledOnce();

    const unauthorized = await client.get("/api/testimonials/admin");
    expect(unauthorized.status).toBe(401);
    expect(unauthorized.headers["cache-control"] ?? "").not.toContain("public");
    expect(cmsMocks.testimonials.listAll).not.toHaveBeenCalled();

    const admin = await client
      .get("/api/testimonials/admin")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(admin.status).toBe(200);
    expect(admin.headers["cache-control"] ?? "").not.toContain("public");
    expect(cmsMocks.testimonials.listAll).toHaveBeenCalledOnce();
  });

  it("validates multipart testimonial CRUD with optional photos", async () => {
    const client = makeClient();

    const unauthorized = await client.post("/api/testimonials").field("name", "Siti");
    expect(unauthorized.status).toBe(401);

    const invalid = await client
      .post("/api/testimonials")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("name", "Siti")
      .field("message", "");
    expect(invalid.status).toBe(400);
    expect(invalid.body).toMatchObject({ success: false, message: "Invalid testimonial data" });
    expect(cmsMocks.testimonials.create).not.toHaveBeenCalled();

    const created = await client
      .post("/api/testimonials")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("name", "Ibu Siti")
      .field("message", "Mantap")
      .field("rating", "4")
      .field("isPublished", "false")
      .attach("photo", Buffer.from("fake-photo"), {
        filename: "testimoni.png",
        contentType: "image/png",
      });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      success: true,
      message: "Testimonial created",
      data: { id: "testimonial-1" },
    });
    expect(cmsMocks.testimonials.create).toHaveBeenCalledWith(
      { name: "Ibu Siti", message: "Mantap", rating: 4, isPublished: false },
      "saved.webp",
    );

    const updated = await client
      .put("/api/testimonials/testimonial-1")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("name", "Ibu Siti")
      .field("message", "Sangat enak")
      .field("isPublished", "true");
    expect(updated.status).toBe(200);
    expect(cmsMocks.testimonials.update).toHaveBeenCalledWith(
      "testimonial-1",
      { name: "Ibu Siti", message: "Sangat enak", isPublished: true },
      undefined,
    );

    cmsMocks.testimonials.remove.mockRejectedValueOnce(
      ApiError.notFound("Testimonial not found"),
    );
    const missing = await client
      .delete("/api/testimonials/missing")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(missing.status).toBe(404);

    const removed = await client
      .delete("/api/testimonials/testimonial-1")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(removed.status).toBe(204);
    expect(cmsMocks.testimonials.remove).toHaveBeenCalledWith("testimonial-1");
  });
});

describe("API contract: simulated transport failures", () => {
  it("maps upstream timeouts and dropped connections to safe 500 envelopes", async () => {
    const client = makeClient();

    cmsMocks.content.get.mockRejectedValueOnce(
      Object.assign(new Error("connect ETIMEDOUT 10.0.0.1:5432"), { code: "ETIMEDOUT" }),
    );
    const timeout = await client.get("/api/content");
    expect(timeout.status).toBe(500);
    expect(timeout.body).toEqual({ success: false, message: "Internal server error" });

    cmsMocks.faqs.list.mockRejectedValueOnce(
      Object.assign(new Error("read ECONNRESET"), { code: "ECONNRESET" }),
    );
    const dropped = await client.get("/api/faqs");
    expect(dropped.status).toBe(500);
    expect(dropped.body).toEqual({ success: false, message: "Internal server error" });
    expect(JSON.stringify(dropped.body)).not.toContain("ECONNRESET");
  });
});
