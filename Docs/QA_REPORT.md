# Laporan QA Nur'Qulbi Catering

Tanggal eksekusi: 27 Desember 2026

## Ringkasan

QA end-to-end dijalankan pada seluruh fitur utama website dan panel admin. Seluruh pengujian otomatis lulus, temuan prioritas tinggi sudah diperbaiki, dan verifikasi akhir dilakukan pada build produksi lokal serta lingkungan E2E terisolasi. Pengujian tidak mengirim email asli, tidak memakai payment gateway, tidak mengubah data production, dan tidak melakukan load test ke production.

## Lingkungan Verifikasi

| Komponen | Lingkungan |
|---|---|
| OS | Windows, PowerShell |
| Frontend | Next.js 16.5.2, build produksi lokal port `3200` |
| Backend audit | Express lokal port `4001` dengan CORS untuk `http://localhost:3200` |
| Backend dev | Docker `http://localhost:4000` (`/api/health` OK) |
| Database | PostgreSQL lokal untuk audit; embedded PostgreSQL terisolasi port `55433` untuk E2E |
| Email | Mailpit lokal/container; tidak ada email asli yang dikirim |
| Browser | Chromium headless (Playwright / Lighthouse) |
| Production | Tidak diuji langsung; tidak ada request load/perf ke production |

Catatan: database dev lokal berisi seed lama dengan kategori produk `boxed-meal`, sedangkan seed dan frontend saat ini memakai kategori publik `catering`/`snack`. Karena itu `/products/[slug]` pada audit lokal mengembalikan 404 untuk data lama tersebut. Ini bukan regresi aplikasi: E2E memakai database terisolasi dengan seed terbaru dan halaman detail produk lulus pengujian axe/smoke. Dataset lokal perlu di-reseed/update agar kategori sesuai.

## Matriks Pengujian

| Prioritas | Area | Cakupan | Hasil |
|---|---|---|---|
| P0 | Autentikasi admin | Login, guard dashboard, kredensial salah, logout, sesi, ganti password | Lulus |
| P0 | Reset password | Request OTP, verifikasi, konfirmasi, login ulang, rate limit, kode salah/kedaluwarsa, email via Mailpit | Lulus |
| P0 | Produk publik/admin | List, filter kategori, pencarian, detail, CRUD admin, publish/unpublish, upload gambar, validasi, 404 | Lulus |
| P0 | Kontak & WhatsApp | Validasi form peminat, pembentukan tautan WhatsApp tanpa membuka aplikasi eksternal | Lulus |
| P0 | Alur admin & fokus | Ketikan per huruf pada form/modal tetap fokus; modal, dialog hapus, dialog ubah password | Lulus |
| P0 | Aksesibilitas | axe WCAG 2A/2AA/2.1A/2.1AA pada halaman publik dan admin; tidak ada temuan serious/critical | Lulus |
| P1 | CMS | Content/profile, gallery, certificates, testimonials, timeline, FAQs: list, create, update, delete, validasi, upload/cleanup gambar | Lulus |
| P1 | Cache & error API | Cache publik, pengecualian endpoint admin, 401/400/404, timeout/ECONNRESET, error tidak membocorkan detail internal | Lulus |
| P1 | Komponen frontend | Halaman admin produk/konten/galeri, form produk, dialog pesanan/picker, auth guard, inquiry, OTP, reset flow | Lulus |
| P1 | API client | Mapping error jaringan/timeout, fallback error, sesi auth | Lulus |
| P2 | Unit utility | SEO metadata, filter gambar, upload gambar, hooks, session, utils | Lulus |
| P2 | E2E flakiness | Seluruh suite browser diulang 3 kali berturut-turut | Lulus |
| P2 | SEO & performa | Metadata/canonical/robots/sitemap, JSON-LD produk, Lighthouse mobile/desktop, perbaikan LCP | Lulus dengan catatan |

## Hasil Otomatis

### Backend

- Perintah: `npm run lint`, `npm run test:coverage`
- Test: **13 file, 114 test lulus**
- Coverage:
  - Statements: **99.69%** (332/333)
  - Branches: **94.28%** (264/280)
  - Functions: **100%** (79/79)
  - Lines: **99.66%** (301/302)
- TypeScript `tsc --noEmit`: lulus

### Frontend

- Perintah: `npm run typecheck`, `npm run test:coverage`, `npm run build`
- Test: **20 file, 143 test lulus**
- Coverage:
  - Statements: **97.48%** (619/635)
  - Branches: **90.04%** (407/452)
  - Functions: **98.89%** (179/181)
  - Lines: **99.12%** (565/570)
- TypeScript `tsc --noEmit`: lulus
- Build produksi Next.js: lulus

### E2E Browser

- Perintah (dari `backend`): `E2E_REPEAT=3 node tests/run-e2e-browser.mjs` (PowerShell: `$env:E2E_REPEAT="3"; node tests/run-e2e-browser.mjs`)
- Infrastruktur terisolasi: embedded PostgreSQL port `55433`, API `4400`, frontend production `3100`, Mailpit acak
- Hasil: **21 lulus dari 21 eksekusi** (7 skenario x 3 repeat)
- Axe: `AXE_FINDINGS []` pada setiap repeat
- Cakupan: axe halaman publik/admin (termasuk `/about` dan `/gallery`), guard/login admin, fokus input per huruf, CRUD produk publish/edit/hapus, reset password via Mailpit, smoke publik, SEO home, filter katalog, validasi kontak dan tautan WhatsApp

## Hasil Lighthouse (Build Produksi Lokal)

Lighthouse dijalankan dengan simulasi mobile bawaan (throttling) dan preset desktop. Median 3 run untuk home; halaman lain 1 run setelah perbaikan. Semua halaman yang diukur memiliki Accessibility, Best Practices, dan SEO **100**.

### Home mobile (sebelum vs sesudah perbaikan LCP)

| Metrik | Sebelum | Sesudah |
|---|---|---|
| Performance score | 82-85 (median 85) | 98-100 (median 100) |
| LCP | 3959-4019 ms (median 3966 ms) | 910-954 ms (median 913 ms) |
| FCP | ~913-950 ms | ~910-954 ms |
| TBT | 162-271 ms | 36-150 ms (median 44 ms) |
| CLS | 0 | 0 |
| Console errors | CORS pada backend dev yang tidak mengizinkan port 3200 (sudah dinetralkan untuk audit) | 0 |

Penyebab utama LCP tinggi: wrapper transisi halaman `animate-page-enter` memakai animasi opacity 520 ms yang menunda render elemen LCP. Setelah animasi opacity wrapper dihapus, LCP turun lebih dari 3 detik secara signifikan.

### Halaman lain (sesudah perbaikan)

| Halaman | Mode | Performance | LCP | FCP | TBT | CLS |
|---|---|---|---|---|---|---|
| Home | Desktop (median 3x) | 100 | 250 ms | 250 ms | 0 ms | 0 |
| `/products` | Mobile | 100 | 682 ms | 682 ms | 37 ms | 0 |
| `/contact` | Mobile | 100 | 832 ms | 832 ms | 38 ms | 0 |
| `/gallery` | Mobile (median 3x) | 97-98 | 2505 ms | ~845 ms | 52 ms | 0 |
| `/about` | Mobile (median 3x) | 97-98 | 2480 ms | ~836 ms | 58 ms | 0 |

Catatan `/gallery` dan `/about`: LCP lokal masih sekitar 2,5 detik karena data seed memakai gambar eksternal `placehold.co` yang harus membuka koneksi ke host luar saat diuji. Perbaikan struktural tetap diterapkan: `/gallery` kini dirender di server (bukan `useEffect` client), gambar awal galeri memakai `loading="eager"` dan prioritas tinggi, serta foto pemilik di `/about` tidak lagi lazy/tertunda animasi reveal. Pengukuran ulang dengan aset upload lokal production diperlukan untuk angka final di production.

`/products/[slug]` tidak diukur dengan Lighthouse pada database lokal karena alasan seed lama di atas; halaman ini lulus E2E dan axe pada database terisolasi.

## Temuan dan Perbaikan

| # | Prioritas | Temuan | Tindakan | Status |
|---|---|---|---|---|
| 1 | Tinggi | Animasi opacity wrapper halaman menunda LCP home hingga ~4 detik | Hapus animasi `animate-page-enter` dari template halaman publik | Diperbaiki; LCP median 913 ms, perf 100 |
| 2 | Tinggi | `/gallery` mengambil data via `useEffect` di client sehingga konten tidak ada di HTML awal dan memperlambat render | Ubah menjadi Server Component async memakai `getPublicGallery` yang di-cache; tambahkan prioritas gambar awal | Diperbaiki; HTML SSR berisi jumlah dan gambar galeri |
| 3 | Tinggi | Foto pemilik `/about` memakai `loading="lazy"` dan tersembunyi di balik animasi reveal meski menjadi LCP | Tambahkan prop `priority` pada `AboutSection`; eager + `fetchPriority="high"` + reveal immediate untuk `/about` | Diperbaiki |
| 4 | Tinggi | `/api/testimonials/admin` mendapat header cache publik | Kecualikan endpoint admin terkait dari cache publik; contract test memverifikasi | Diperbaiki |
| 5 | Tinggi | Input admin kehilangan fokus saat mengetik karena effect modal bergantung pada callback yang berubah | Stabilkan callback dengan ref dan focus effect; tambah regression test E2E per huruf | Diperbaiki |
| 6 | Sedang | Harga produk tampil di area publik/home | Sembunyikan harga di kartu/detail/dialog publik, batasi home maksimal 6 produk, API publik memetakan produk tanpa harga; test memastikan tidak ada `Rp` di `#paket` | Diperbaiki |
| 7 | Sedang | Aset `box.webp` terlalu besar | Optimasi gambar menjadi 80.204 byte dari 126.642 byte | Diperbaiki |
| 8 | Rendah | Lighthouse melaporkan unused JS (~26 KiB), unused CSS (~12 KiB), `bf-cache` no-store, dan peluang kompresi `box.webp` | Dicatat sebagai optimasi lanjutan non-blocking; tidak mengubah arsitektur/framework | Dicatat |
| 9 | Rendah | `/products` masih client-fetched untuk daftar produk (metadata sudah ada lewat layout) | Konten katalog belum SSR; kandidat perbaikan SEO lanjutan | Dicatat |
| 10 | Rendah | `testimonials` validation memakai default `isPublished: true` saat field dihilangkan pada update parsial | Kontrak saat ini mengizinkan publish via update parsial; perlu keputusan bisnis/validasi eksplisit | Dicatat |
| 11 | Rendah | Modul `inquiries` ada di backend tetapi tidak di-mount (`/api/inquiries` 404) | Sesuai desain saat ini (inquiry via WhatsApp), tapi dead code | Dicatat |
| 12 | Rendah | Update parsial produk mengosongkan field nullable (`category`, `description`, `minOrder`) | Perilaku sesuai form admin yang selalu mengirim semua field; API lain perlu mengirim payload lengkap | Dicatat |
| 13 | Info | Database dev lokal berisi kategori lama `boxed-meal` | Perlu reseed/update data lokal agar halaman detail produk bisa dibuka di lingkungan dev | Tindak lanjut data lokal |

## Bukti Perubahan Utama

- `backend/src/app.ts`: pengecualian cache publik untuk endpoint admin produk/testimoni/catalog version.
- `backend/tests/contract/api.contract.test.ts`: 26 test kontrak, termasuk CMS, upload, cache, timeout, error internal.
- `backend/tests/unit/cms-services.test.ts`: 19 test unit service CMS baru.
- `frontend/src/app/(site)/template.tsx`: menghapus animasi opacity yang menunda LCP.
- `frontend/src/app/(site)/gallery/page.tsx`: SSR galeri dengan error state dan tautan coba lagi.
- `frontend/src/components/organisms/GalleryMasonry.tsx`: `priorityCount` untuk gambar awal.
- `frontend/src/components/organisms/AboutSection.tsx` dan `frontend/src/app/(site)/about/page.tsx`: prioritas gambar/reveal di `/about`.
- `frontend/e2e/accessibility.spec.ts`: tambah `/about` dan `/gallery` ke audit axe.
- Perbaikan fokus: `frontend/src/components/fragments/Modal.tsx`, `ChangePasswordDialog.tsx`, `ProductOrderDialog.tsx`, plus regression test `frontend/e2e/admin.spec.ts`.
- Test baru/expanded: `frontend/tests/components/AdminContentPage.test.tsx` (4), `AdminGalleryPage.test.tsx` (6), perluasan `ProductForm.test.tsx`, `api-client.test.ts`, `image-storage.test.ts`.

## Keterbatasan dan Belum Dikerjakan

- Belum ada akses SSH/Tailscale/identitas host STB yang terverifikasi, sehingga pengecekan status Docker FE/BE STB secara read-only belum dijalankan.
- Production tidak diuji performa/load secara langsung tanpa izin; laporan Lighthouse di atas berasal dari build produksi lokal.
- Belum ada CI untuk load test/k6; CI baru mencakup backend, frontend, dan E2E browser 3x + axe.
- Residual findings non-blocking (#8-#12) dicatat untuk iterasi berikutnya.

## Cara Menjalankan Ulang

```bash
# Backend
cd backend
npm ci
npx prisma generate
npm run lint
npm run test:coverage

# Frontend
cd ../frontend
npm ci
npm run typecheck
npm run test:coverage
npm run build

# E2E terisolasi (butuh Docker untuk Mailpit dan browser Playwright)
cd ../backend
E2E_REPEAT=3 node tests/run-e2e-browser.mjs
```

Di PowerShell: `$env:E2E_REPEAT="3"; node tests/run-e2e-browser.mjs`.
