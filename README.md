# Website & Pemasaran Media Sosial — Nur'Qulbi Catering

Monorepo untuk proyek website promosi **Nur'Qulbi Catering, Snack & Kue Kering**.

## Struktur

```
Web MPTI/
├── frontend/        # Next.js + TypeScript + Tailwind CSS (ditayangkan di Vercel)
├── backend/         # Express + TypeScript + Prisma + PostgreSQL (Docker)
└── docker-compose.yml
```

## Teknologi yang Digunakan

| Lapisan | Teknologi |
|----------|------------|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, Axios |
| Backend | Express, TypeScript, Prisma ORM, PostgreSQL |
| Autentikasi | JWT (satu akun admin, tanpa pendaftaran) |
| Penyimpanan | Volume `/uploads` lokal (tetap ada setelah kontainer restart) |
| DevOps | Docker, Docker Compose, GitHub Actions (rencana) |

## Fitur Utama

- Katalog produk publik dengan filter kategori Catering dan Snack, pencarian, serta halaman detail produk.
- Formulir peminat dengan pop-up pemilih menu: pengunjung bisa memilih beberapa produk dan menentukan jumlah untuk masing-masing produk.
- Ringkasan pesanan hanya tersimpan sementara di memori halaman, tanpa `localStorage` maupun `sessionStorage`, sehingga hilang saat halaman dimuat ulang atau ditutup.
- Permintaan diteruskan langsung ke WhatsApp dengan daftar produk dan jumlah yang sudah terisi. Tidak ada pembayaran di muka.
- Panel admin untuk mengelola produk (termasuk unggah gambar), profil usaha, galeri, testimoni, FAQ, sertifikat, dan timeline.

## Cara Menjalankan

### Persyaratan

- Node.js 20 atau lebih baru
- Docker dan Docker Compose

### 1. Menjalankan seluruh aplikasi (Docker)

```bash
docker compose up -d --build
```

Perintah ini menyalakan frontend di [http://localhost:3000](http://localhost:3000), API di `http://localhost:4000`, dan PostgreSQL pada port `5432`. Backend menerapkan migrasi Prisma yang tertunda secara otomatis saat aplikasi dimulai. Frontend memakai `http://localhost:4000` untuk permintaan dari browser dan alamat `http://backend:4000` (khusus Compose) untuk render di sisi server.

### 2. Pengembangan lokal (opsional)

Jalankan hanya database terlebih dahulu:

```bash
docker compose up -d postgres
```

Pada terminal pertama, jalankan backend:

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run seed
npm run dev
```

Pada terminal kedua, jalankan frontend:

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Penyiapan Admin Awal

Untuk database baru, salin `.env.example` di direktori utama menjadi `.env` dan tentukan `SEED_ADMIN_PASSWORD` bersifat pribadi dengan panjang minimal 8 karakter sebelum menjalankan Docker. Setelah itu, inisialisasi database:

```bash
docker compose up -d --build
docker compose exec backend npm run seed
```

Proses pengisian awal hanya membuat admin jika belum ada dan tidak pernah mengubah kredensial yang sudah ada, sehingga aman setelah restart atau penerbitan ulang. Tetapkan kedua variabel pengisian awal hanya pada pertama kali; setelah admin ada, keduanya diabaikan. Proses ini tidak pernah menampilkan kata sandi dan tidak menyediakan pendaftaran admin. Proses ini juga memasukkan profil usaha awal dan produk contoh; ganti data contoh dengan data resmi mitra sebelum peluncuran. Untuk pengembangan backend lokal, tetapkan variabel yang sama di `backend/.env`.

### Ubah & Reset Kata Sandi Admin

- **Ubah kata sandi:** klik **Ubah Kata Sandi** di header panel admin, lalu isi kata sandi saat ini dan kata sandi baru (minimal 8 karakter). Semua sesi login lama langsung tidak berlaku setelah perubahan.
- **Lupa kata sandi:** klik **Lupa kata sandi?** di halaman login → `/forgot-password` (**Kirim Kode ke Email**) → `/reset-code` (verifikasi 6 digit; kode salah memicu animasi goyang dan garis merah sesaat) → jika kode benar, lanjut ke `/reset-password` untuk mengisi **Kata sandi baru** dan **Ulangi kata sandi baru**. Kode berlaku 10 menit, hanya sekali pakai, dan dibatasi 10 permintaan per 15 menit.

Pengiriman email memakai SMTP gratis (misalnya Gmail dengan *App Password*, bukan password akun Gmail biasa). Isi variabel berikut di `.env` utama (Docker) atau `backend/.env` (pengembangan lokal), lalu restart backend:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=akun-gmail-anda@gmail.com
SMTP_PASS=app-password-16-karakter
RESET_EMAIL_TO=email-tujuan-reset@gmail.com
```

`SMTP_FROM` opsional (default `SMTP_USER`) dan `RESET_EMAIL_TO` opsional (default `SMTP_USER`). Tanpa konfigurasi ini, tombol reset menampilkan pesan bahwa pengiriman email belum dikonfigurasi.

## Ringkasan API

Halaman utama menggabungkan profil usaha, produk yang sudah diterbitkan, tautan media sosial yang diatur, kontak WhatsApp, dan peta berdasarkan alamat usaha. Daftar serta halaman detail produk publik dibatasi pada kategori Catering dan Snack; kategori lain tetap bisa dikelola admin tetapi tidak ditampilkan kepada pengunjung. Tidak ada keranjang belanja maupun pembayaran online. Di formulir peminat, pengunjung membuka pop-up katalog, memilih satu atau beberapa produk beserta jumlahnya, lalu mengirim permintaan yang sudah terisi ke WhatsApp. Kontak, media sosial, dan peta diatur melalui profil usaha.

| Metode | Endpoint | Akses | Keterangan |
|--------|----------|-------|------------|
| POST | `/api/auth/login` | publik | Masuk admin |
| POST | `/api/auth/logout` | admin | Membatalkan token |
| GET  | `/api/auth/me` | admin | Sesi saat ini |
| POST | `/api/auth/reset-request` | publik | Mengirim kode reset 6 digit ke email admin |
| POST | `/api/auth/reset-verify` | publik | Memeriksa kebenaran kode tanpa menghabiskannya |
| POST | `/api/auth/reset-confirm` | publik | Mengubah kata sandi memakai kode reset |
| POST | `/api/auth/change-password` | admin | Mengubah kata sandi dengan kata sandi saat ini |
| GET  | `/api/products` | publik | Daftar produk yang diterbitkan |
| GET  | `/api/products/:slug` | publik | Detail produk |
| POST | `/api/products` | admin | Tambah produk |
| PUT  | `/api/products/:id` | admin | Ubah produk |
| DELETE | `/api/products/:id` | admin | Hapus produk |
| GET  | `/api/gallery` | publik | Daftar foto galeri |
| POST/PUT/DELETE | `/api/gallery...` | admin | Kelola galeri |
| GET  | `/api/content` | publik | Profil usaha |
| PUT  | `/api/content` | admin | Ubah profil |
| GET  | `/api/health` | publik | Pemeriksaan kesehatan |

## Pengujian dan QA

Laporan QA lengkap beserta matriks pengujian, hasil coverage, temuan, dan hasil Lighthouse tersedia di [`Docs/QA_REPORT.md`](Docs/QA_REPORT.md).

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

# E2E browser terisolasi (embedded PostgreSQL + Mailpit + Playwright)
cd ../backend
npm run test:e2e:browser
```

E2E browser membutuhkan Docker untuk Mailpit, browser Playwright Chromium, dan menjalankan suite 3x secara default (`E2E_REPEAT=3`). Workflow CI tersedia di `.github/workflows/ci.yml`.

## Konvensi Arsitektur

### Frontend

- **Atomic Design**: `atoms` → `molecules` → `organisms` → `fragments` → `layouts`
- **Berdasarkan fitur**: setiap domain (`products`, `auth`, `content`) memiliki hook, layanan, dan tipe sendiri
- Halaman di dalam `src/app/` tetap tipis — logika berada di `features/`

### Backend

- **Modul per domain**: `modules/<domain>/` berisi routes, controller, service, dan validation
- Alur permintaan: `routes → validation → controller → service → prisma → response`
- Kode lintas modul berada di `shared/`, `middlewares/`, dan `lib/`

### Penamaan Database

Tabel PostgreSQL memakai nama `snake_case` yang mudah dibaca: `admins`, `products`, `gallery_images`, dan `business_profile`. Kolom database juga memakai `snake_case`; field Prisma dan API tetap memakai `camelCase`. Endpoint profil publik tetap `/api/content` demi kompatibilitas dengan frontend.

Migrasi penamaan dilakukan dengan penggantian nama langsung, sehingga pembatalannya adalah kebalikan dari penggantian tersebut. Migrasi ini tidak menghapus atau mengubah baris yang tersimpan.
