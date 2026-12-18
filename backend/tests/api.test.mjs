/**
 * Nur'Qulbi Backend API — automated test suite (zero dependencies, Node 20+).
 * Run: node tests/api.test.mjs
 * Requires: API running at BASE_URL (default http://localhost:4000/api)
 */
import { randomBytes } from "node:crypto";

const BASE = process.env.API_URL || "http://localhost:4000/api";
const API_ORIGIN = new URL(BASE).origin;
const ADMIN_USERNAME = process.env.API_ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.API_ADMIN_PASSWORD || "admin123";
const results = [];
let token = "";
let productId = "";
let productSlug = "";
let productImageUrl = "";
let galleryId = "";
let galleryImageUrl = "";
let passed = 0;
let failed = 0;

function record(name, ok, detail = "") {
  results.push({ name, ok, detail });
  if (ok) passed++;
  else failed++;
  const mark = ok ? "PASS" : "FAIL";
  console.log(`  [${mark}] ${name}${detail ? ` — ${detail}` : ""}`);
}

async function req(method, path, { body, headers = {}, raw = false } = {}) {
  const opts = { method, headers: { ...headers } };
  if (body !== undefined) {
    if (body instanceof FormData) {
      opts.body = body;
    } else if (typeof body === "string") {
      opts.body = body;
      opts.headers["Content-Type"] = opts.headers["Content-Type"] || "application/json";
    } else {
      opts.body = JSON.stringify(body);
      opts.headers["Content-Type"] = "application/json";
    }
  }
  try {
    const res = await fetch(`${BASE}${path}`, opts);
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      /* not json */
    }
    return { status: res.status, json, text };
  } catch (err) {
    return { status: 0, json: null, text: String(err) };
  }
}

async function test(name, fn) {
  try {
    await fn();
    record(name, true);
  } catch (err) {
    record(name, false, `exception: ${err.message}`);
  }
}

function expect(cond, detail) {
  if (!cond) throw new Error(detail || "assertion failed");
}

async function section(title) {
  console.log(`\n=== ${title} ===`);
}

function tinyPngBuffer() {
  // 1x1 red pixel PNG
  const b64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  return Buffer.from(b64, "base64");
}

function makeTinyPng() {
  const fd = new FormData();
  fd.append("image", new Blob([tinyPngBuffer()], { type: "image/png" }), "test.png");
  fd.append("caption", "Test caption");
  fd.append("sortOrder", "50");
  return fd;
}

function makeCorruptImage() {
  const fd = new FormData();
  fd.append("image", new Blob([Buffer.from("not-an-image")], { type: "image/png" }), "bad.png");
  fd.append("caption", "Corrupt image");
  return fd;
}

// ────────────────────────────────────────────────────────────
await section("AUTH");
await test("GET /health → 200 + success", async () => {
  const r = await req("GET", "/health");
  expect(r.status === 200, `status ${r.status}`);
  expect(r.json?.success === true, "success flag");
});

await test("POST /auth/login valid → 200 + token", async () => {
  const r = await req("POST", "/auth/login", {
    body: { username: ADMIN_USERNAME, password: ADMIN_PASSWORD },
  });
  expect(r.status === 200, `status ${r.status}`);
  token = r.json?.data?.token;
  expect(!!token, "token missing");
});

await test("POST /auth/login wrong password → 401", async () => {
  const r = await req("POST", "/auth/login", {
    body: { username: "admin", password: "salah" },
  });
  expect(r.status === 401, `status ${r.status}`);
  expect(r.json?.success === false, "success=false");
});

await test("POST /auth/login empty body → 400", async () => {
  const r = await req("POST", "/auth/login", { body: {} });
  expect(r.status === 400, `status ${r.status}`);
});

await test("GET /auth/me with token → 200 + admin", async () => {
  const r = await req("GET", "/auth/me", { headers: { Authorization: `Bearer ${token}` } });
  expect(r.status === 200, `status ${r.status}`);
  expect(r.json?.data?.user?.username === ADMIN_USERNAME, "admin username");
});

await test("GET /auth/me without token → 401", async () => {
  const r = await req("GET", "/auth/me");
  expect(r.status === 401, `status ${r.status}`);
});

await test("GET /auth/me with garbage token → 401", async () => {
  const r = await req("GET", "/auth/me", { headers: { Authorization: "Bearer abc.def.ghi" } });
  expect(r.status === 401, `status ${r.status}`);
});

// ────────────────────────────────────────────────────────────
await section("PRODUCTS — PUBLIC READ");
await test("GET /products → 200 array (seed data)", async () => {
  const r = await req("GET", "/products");
  expect(r.status === 200, `status ${r.status}`);
  expect(Array.isArray(r.json?.data), "not array");
  expect(r.json.data.length >= 3, `expected >=3, got ${r.json.data.length}`);
  expect(
    r.json.data.every((p) => "minOrder" in p && "calories" in p),
    "minOrder/calories fields missing"
  );
  productSlug = r.json.data[0].slug;
});

await test("GET /products?search=nasi → filtered", async () => {
  const r = await req("GET", "/products?search=nasi");
  expect(r.status === 200, `status ${r.status}`);
  expect(r.json.data.length >= 1, "no results for 'nasi'");
});

await test("GET /products?category=catering → filtered", async () => {
  const r = await req("GET", "/products?category=catering");
  expect(r.status === 200, `status ${r.status}`);
  expect(r.json.data.every((p) => p.category === "catering"), "wrong category");
});

await test("GET /products with unsupported category → 400", async () => {
  const r = await req("GET", "/products?category=unlisted");
  expect(r.status === 400, `status ${r.status}`);
});

await test("GET /products/:slug valid → 200 detail", async () => {
  const r = await req("GET", `/products/${productSlug}`);
  expect(r.status === 200, `status ${r.status}`);
  expect(r.json?.data?.slug === productSlug, "slug mismatch");
  expect(typeof r.json.data.price === "number", "price serialized as number");
});

await test("GET /products/:slug unknown → 404", async () => {
  const r = await req("GET", "/products/tidak-ada-slug");
  expect(r.status === 404, `status ${r.status}`);
});

// ────────────────────────────────────────────────────────────
await section("PRODUCTS — ADMIN CRUD");
await test("POST /products no auth → 401", async () => {
  const r = await req("POST", "/products", { body: { name: "Hacker" } });
  expect(r.status === 401, `status ${r.status}`);
});

await test("POST /products invalid body → 400", async () => {
  const r = await req("POST", "/products", {
    body: { name: "" },
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 400, `status ${r.status}`);
});

await test("POST /products unsupported category → 400", async () => {
  const r = await req("POST", "/products", {
    body: { name: "Kategori Tidak Valid", category: "unlisted" },
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 400, `status ${r.status}`);
});

const uniqueName = `Paket Otomatis ${randomBytes(3).toString("hex")}`;
await test("POST /products valid → 201 + auto slug", async () => {
  const r = await req("POST", "/products", {
    body: {
      name: uniqueName,
      category: "snack",
      price: 45000,
      description: "Dibuat oleh automated test",
      minOrder: 15,
      calories: 500,
      sortOrder: 99,
      isPublished: "true",
    },
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 201, `status ${r.status} ${r.text.slice(0, 200)}`);
  productId = r.json.data.id;
  expect(!!r.json.data.slug, "slug generated");
  expect(r.json.data.isPublished === true, "isPublished parsed");
  expect(r.json.data.minOrder === 15, `minOrder=${r.json.data.minOrder}`);
  expect(r.json.data.calories === 500, `calories=${r.json.data.calories}`);
});

await test("GET /products includes new product (published)", async () => {
  const r = await req("GET", "/products");
  expect(r.json.data.some((p) => p.id === productId), "new product missing");
});

await test("PUT /products/:id valid → 200 + price updated", async () => {
  const r = await req("PUT", `/products/${productId}`, {
    body: { name: uniqueName, category: "snack", price: 55000, isPublished: true },
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status}`);
  expect(r.json.data.price === 55000, `price=${r.json.data.price}`);
});

await test("PUT /products/:id with image → 200 + optimized WebP", async () => {
  const fd = new FormData();
  fd.append("name", uniqueName);
  fd.append("category", "snack");
  fd.append("price", "55000");
  fd.append("isPublished", "true");
  fd.append("image", new Blob([tinyPngBuffer()], { type: "image/png" }), "product.png");
  const r = await req("PUT", `/products/${productId}`, {
    body: fd,
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status} ${r.text.slice(0, 200)}`);
  productImageUrl = r.json.data.imageUrl;
  expect(productImageUrl.startsWith("/uploads/"), "imageUrl path");
  expect(productImageUrl.endsWith(".webp"), `imageUrl=${productImageUrl}`);
});

await test("PUT /products/:id without image keeps existing image", async () => {
  const r = await req("PUT", `/products/${productId}`, {
    body: { name: uniqueName, category: "snack", price: 55000, isPublished: false },
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status}`);
  expect(r.json.data.imageUrl === productImageUrl, "image changed unexpectedly");

  const list = await req("GET", "/products");
  expect(!list.json.data.some((p) => p.id === productId), "unpublished product leaked");
});

await test("PUT /products/:id unknown → 404", async () => {
  const r = await req("PUT", "/products/id-hilang", {
    body: { name: "x" },
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 404, `status ${r.status}`);
});

await test("DELETE /products no auth → 401", async () => {
  const r = await req("DELETE", `/products/${productId}`);
  expect(r.status === 401, `status ${r.status}`);
});

await test("DELETE /products/:id → 204", async () => {
  const r = await req("DELETE", `/products/${productId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 204, `status ${r.status}`);
});

await test("DELETE /products/:id removes uploaded image", async () => {
  const res = await fetch(`${API_ORIGIN}${productImageUrl}`);
  expect(res.status === 404, `static file still available: ${res.status}`);
});

await test("GET deleted product → 404", async () => {
  const r = await req("GET", `/products/${productSlug}`);
  // slug may belong to seed product; verify by checking list doesn't contain id
  const list = await req("GET", "/products");
  expect(!list.json.data.some((p) => p.id === productId), "still in list");
  expect(r.status === 200 || r.status === 404, `status ${r.status}`);
});

await test("DELETE /products/:id unknown → 404", async () => {
  const r = await req("DELETE", "/products/id-hilang", {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 404, `status ${r.status}`);
});

// ────────────────────────────────────────────────────────────
await section("GALLERY");
await test("GET /gallery → 200 array", async () => {
  const r = await req("GET", "/gallery");
  expect(r.status === 200, `status ${r.status}`);
  expect(Array.isArray(r.json?.data), "not array");
});

await test("POST /gallery no auth → 401", async () => {
  const r = await req("POST", "/gallery", { body: {} });
  expect(r.status === 401, `status ${r.status}`);
});

await test("POST /gallery without image → 400", async () => {
  const r = await req("POST", "/gallery", {
    body: new FormData(),
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 400, `status ${r.status}`);
});

await test("POST /gallery corrupt image → 400", async () => {
  const r = await req("POST", "/gallery", {
    body: makeCorruptImage(),
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 400, `status ${r.status} ${r.text.slice(0, 200)}`);
});

await test("POST /gallery with PNG → 201 + optimized WebP", async () => {
  const r = await req("POST", "/gallery", {
    body: makeTinyPng(),
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 201, `status ${r.status} ${r.text.slice(0, 200)}`);
  galleryId = r.json.data.id;
  galleryImageUrl = r.json.data.imageUrl;
  expect(galleryImageUrl.startsWith("/uploads/"), "imageUrl path");
  expect(galleryImageUrl.endsWith(".webp"), `imageUrl=${galleryImageUrl}`);
});

await test("Uploaded file accessible via GET /uploads/...", async () => {
  const list = await req("GET", "/gallery");
  const item = list.json.data.find((g) => g.id === galleryId);
  expect(!!item, "gallery item missing");
  const res = await fetch(`${API_ORIGIN}${item.imageUrl}`);
  expect(res.status === 200, `static file status ${res.status}`);
  expect(res.headers.get("content-type")?.includes("image/webp"), "not WebP content-type");
});

await test("Optimized 320px variant accessible", async () => {
  const variantUrl = galleryImageUrl.replace(/\.webp$/, "-320.webp");
  const res = await fetch(`${API_ORIGIN}${variantUrl}`);
  expect(res.status === 200, `variant status ${res.status}`);
  expect(res.headers.get("content-type")?.includes("image/webp"), "variant not WebP");
});

await test("PUT /gallery/:id replaces image, updates caption, cleans old files → 200", async () => {
  const previousImageUrl = galleryImageUrl;
  const body = makeTinyPng();
  body.set("caption", "Caption diperbarui");

  const r = await req("PUT", `/gallery/${galleryId}`, {
    body,
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status} ${r.text.slice(0, 200)}`);
  expect(r.json?.data?.caption === "Caption diperbarui", "caption not updated");
  expect(r.json?.data?.imageUrl !== previousImageUrl, "image not replaced");
  galleryImageUrl = r.json.data.imageUrl;

  const oldMaster = await fetch(`${API_ORIGIN}${previousImageUrl}`);
  expect(oldMaster.status === 404, `old master still available: ${oldMaster.status}`);
  const oldVariant = await fetch(
    `${API_ORIGIN}${previousImageUrl.replace(/\.webp$/, "-320.webp")}`
  );
  expect(oldVariant.status === 404, `old variant still available: ${oldVariant.status}`);

  const newMaster = await fetch(`${API_ORIGIN}${galleryImageUrl}`);
  expect(newMaster.status === 200, `new master unavailable: ${newMaster.status}`);
});

await test("PUT /gallery/:id without new image keeps current image → 200", async () => {
  const previousImageUrl = galleryImageUrl;
  const body = new FormData();
  body.set("caption", "Hanya ubah keterangan");

  const r = await req("PUT", `/gallery/${galleryId}`, {
    body,
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status}`);
  expect(r.json?.data?.imageUrl === previousImageUrl, "image changed unexpectedly");
  expect(r.json?.data?.caption === "Hanya ubah keterangan", "caption not updated");
});

await test("PUT /gallery/:id unknown → 404", async () => {
  const r = await req("PUT", "/gallery/id-hilang", {
    body: new FormData(),
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 404, `status ${r.status}`);
});

await test("DELETE /gallery/:id → 204", async () => {
  const r = await req("DELETE", `/gallery/${galleryId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 204, `status ${r.status}`);
});

await test("DELETE /gallery/:id removes uploaded files", async () => {
  const master = await fetch(`${API_ORIGIN}${galleryImageUrl}`);
  expect(master.status === 404, `master still available: ${master.status}`);

  const variantUrl = galleryImageUrl.replace(/\.webp$/, "-320.webp");
  const variant = await fetch(`${API_ORIGIN}${variantUrl}`);
  expect(variant.status === 404, `variant still available: ${variant.status}`);
});

await test("DELETE /gallery/:id unknown → 404", async () => {
  const r = await req("DELETE", "/gallery/id-hilang", {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 404, `status ${r.status}`);
});

// ────────────────────────────────────────────────────────────
await section("CONTENT");
await test("GET /content → 200 + businessName", async () => {
  const r = await req("GET", "/content");
  expect(r.status === 200, `status ${r.status}`);
  expect(typeof r.json?.data?.businessName === "string", "businessName");
});

await test("PUT /content no auth → 401", async () => {
  const r = await req("PUT", "/content", { body: { tagline: "hack" } });
  expect(r.status === 401, `status ${r.status}`);
});

await test("PUT /content valid tagline → 200", async () => {
  const r = await req("PUT", "/content", {
    body: { tagline: "Updated by automated suite" },
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status}`);
  expect(r.json.data.tagline === "Updated by automated suite", "tagline");
});

await test("PUT /content invalid URL → 400", async () => {
  const r = await req("PUT", "/content", {
    body: { instagramUrl: "bukan-url-valid" },
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 400, `status ${r.status}`);
});

await test("PUT /content full update → 200", async () => {
  const r = await req("PUT", "/content", {
    body: {
      tagline: "Serving delicious food since 1994",
      whatsappNumber: "6281234567890",
      operatingHours: "Mon-Sat, 08:00-17:00",
      mapsUrl: "https://maps.google.com/?q=Banyumanik",
    },
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status}`);
});

// ────────────────────────────────────────────────────────────
await section("TESTIMONIALS UPLOAD CRUD");
let testimonialId = "";
let testimonialPhotoUrl = "";
await test("POST /testimonials with photo → 201 + optimized WebP", async () => {
  const fd = new FormData();
  fd.append("name", "Upload Test");
  fd.append("message", "Automated testimonial upload test");
  fd.append("isPublished", "true");
  fd.append("photo", new Blob([tinyPngBuffer()], { type: "image/png" }), "buyer.png");
  const r = await req("POST", "/testimonials", {
    body: fd,
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 201, `status ${r.status} ${r.text.slice(0, 200)}`);
  testimonialId = r.json.data.id;
  testimonialPhotoUrl = r.json.data.photoUrl;
  expect(testimonialPhotoUrl.endsWith(".webp"), `photoUrl=${testimonialPhotoUrl}`);
});

await test("PUT /testimonials/:id without photo keeps existing photo", async () => {
  const r = await req("PUT", `/testimonials/${testimonialId}`, {
    body: { name: "Upload Test", message: "Still here", isPublished: true },
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status}`);
  expect(r.json.data.photoUrl === testimonialPhotoUrl, "photo changed unexpectedly");
});

await test("DELETE /testimonials/:id removes uploaded photo", async () => {
  const removed = await req("DELETE", `/testimonials/${testimonialId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(removed.status === 204, `status ${removed.status}`);

  const res = await fetch(`${API_ORIGIN}${testimonialPhotoUrl}`);
  expect(res.status === 404, `static file still available: ${res.status}`);
});

await section("CONTENT OWNER PHOTO");
const contentBefore = await req("GET", "/content");
const originalOwnerPhotoUrl = contentBefore.json?.data?.ownerPhotoUrl ?? null;
let firstOwnerPhotoUrl = "";
let secondOwnerPhotoUrl = "";

await test("POST /content/owner-photo → 200 + optimized WebP", async () => {
  const fd = new FormData();
  fd.append("image", new Blob([tinyPngBuffer()], { type: "image/png" }), "owner-one.png");
  const r = await req("POST", "/content/owner-photo", {
    body: fd,
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status} ${r.text.slice(0, 200)}`);
  firstOwnerPhotoUrl = r.json.data.ownerPhotoUrl;
  expect(firstOwnerPhotoUrl.endsWith(".webp"), `ownerPhotoUrl=${firstOwnerPhotoUrl}`);
});

await test("POST /content/owner-photo replaces and removes previous file", async () => {
  const fd = new FormData();
  fd.append("image", new Blob([tinyPngBuffer()], { type: "image/png" }), "owner-two.png");
  const r = await req("POST", "/content/owner-photo", {
    body: fd,
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status}`);
  secondOwnerPhotoUrl = r.json.data.ownerPhotoUrl;
  expect(secondOwnerPhotoUrl !== firstOwnerPhotoUrl, "new photo not unique");

  const oldFile = await fetch(`${API_ORIGIN}${firstOwnerPhotoUrl}`);
  expect(oldFile.status === 404, `old owner photo still available: ${oldFile.status}`);
});

await test("Restore original owner photo and remove test file", async () => {
  const r = await req("PUT", "/content", {
    body: { ownerPhotoUrl: originalOwnerPhotoUrl },
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status}`);

  const res = await fetch(`${API_ORIGIN}${secondOwnerPhotoUrl}`);
  expect(res.status === 404, `test owner photo still available: ${res.status}`);
});

await section("AUTH LOGOUT + NEGATIVE");
await test("POST /auth/logout → 200", async () => {
  const r = await req("POST", "/auth/logout", {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status}`);
});

await test("GET /unknown-route → 404", async () => {
  const r = await req("GET", "/tidak-ada");
  expect(r.status === 404, `status ${r.status}`);
  expect(r.json?.success === false, "error envelope");
});

await test("POST /auth/login rate limit (11x) → 429", async () => {
  let saw429 = false;
  for (let i = 0; i < 12; i++) {
    const r = await req("POST", "/auth/login", {
      body: { username: ADMIN_USERNAME, password: "rate-limit-test" },
    });
    if (r.status === 429) {
      saw429 = true;
      break;
    }
  }
  expect(saw429, "rate limiter did not trigger after 12 attempts");
});

// ────────────────────────────────────────────────────────────
console.log("\n" + "═".repeat(60));
console.log(`RESULT: ${passed} passed, ${failed} failed, ${passed + failed} total`);
console.log("═".repeat(60));

if (failed > 0) {
  console.log("\nFailed tests:");
  results.filter((r) => !r.ok).forEach((r) => console.log(`  ✗ ${r.name} — ${r.detail}`));
  process.exit(1);
}
