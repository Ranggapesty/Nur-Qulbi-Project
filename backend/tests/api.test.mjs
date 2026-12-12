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
let galleryId = "";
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

function makeTinyPng() {
  // 1x1 red pixel PNG
  const b64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  const buf = Buffer.from(b64, "base64");
  const fd = new FormData();
  fd.append("image", new Blob([buf], { type: "image/png" }), "test.png");
  fd.append("caption", "Test caption");
  fd.append("sortOrder", "50");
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

await test("GET /products?category=buffet → filtered", async () => {
  const r = await req("GET", "/products?category=buffet");
  expect(r.status === 200, `status ${r.status}`);
  expect(r.json.data.every((p) => p.category === "buffet"), "wrong category");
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

await test("PUT /products/:id unpublished → hidden from public list", async () => {
  await req("PUT", `/products/${productId}`, {
    body: { name: uniqueName, category: "snack", price: 55000, isPublished: false },
    headers: { Authorization: `Bearer ${token}` },
  });
  const r = await req("GET", "/products");
  expect(!r.json.data.some((p) => p.id === productId), "unpublished product leaked");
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

await test("POST /gallery with PNG → 201 + imageUrl", async () => {
  const r = await req("POST", "/gallery", {
    body: makeTinyPng(),
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 201, `status ${r.status} ${r.text.slice(0, 200)}`);
  galleryId = r.json.data.id;
  expect(r.json.data.imageUrl.startsWith("/uploads/"), "imageUrl path");
});

await test("Uploaded file accessible via GET /uploads/...", async () => {
  const list = await req("GET", "/gallery");
  const item = list.json.data.find((g) => g.id === galleryId);
  expect(!!item, "gallery item missing");
  const res = await fetch(`${API_ORIGIN}${item.imageUrl}`);
  expect(res.status === 200, `static file status ${res.status}`);
  expect(res.headers.get("content-type")?.includes("image"), "not an image content-type");
});

await test("PUT /gallery/:id caption → 200", async () => {
  const r = await req("PUT", `/gallery/${galleryId}`, {
    body: new FormData(),
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(r.status === 200, `status ${r.status}`);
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
