"use client";

import Link from "next/link";
import { StatCard } from "@/components/molecules/StatCard";
import { StatusAlert } from "@/components/molecules/StatusAlert";
import { ButtonLink } from "@/components/atoms/ButtonLink";
import { Icon } from "@/components/atoms/Icon";
import { Reveal } from "@/components/atoms/Reveal";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminSectionCard } from "@/components/admin/AdminSectionCard";
import { useProducts } from "@/features/products/hooks/useProducts";
import { useContent } from "@/features/content/hooks/useContent";

const GUIDE_STEPS = [
  {
    title: "Lengkapi profil usaha",
    description: "Nama usaha, tagline, alamat, jam operasional, dan nomor WhatsApp.",
    href: "/dashboard/content",
    cta: "Atur profil",
    icon: "restaurant" as const,
  },
  {
    title: "Isi sejarah & foto pemilik",
    description: "Tampilkan perjalanan usaha dan sambutan pemilik di beranda.",
    href: "/dashboard/content",
    cta: "Isi sejarah",
    icon: "quote" as const,
  },
  {
    title: "Lengkapi galeri & konten kepercayaan",
    description: "Unggah foto galeri, sertifikat, testimoni pelanggan, dan pertanyaan umum.",
    href: "/dashboard/gallery",
    cta: "Kelola galeri",
    icon: "image" as const,
  },
  {
    title: "Publikasikan produk",
    description: "Pastikan kategori, deskripsi, dan status produk sudah benar agar tampil di katalog.",
    href: "/dashboard/products",
    cta: "Kelola produk",
    icon: "package" as const,
  },
];

export default function DashboardOverviewPage() {
  const { products, loading, error: productsError } = useProducts({ admin: true, enabled: true });
  const { content, error: contentError } = useContent();

  const published = products.filter((p) => p.isPublished).length;
  const draft = products.filter((p) => !p.isPublished).length;
  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Ringkasan"
        description="Pantau konten dan produk website dari satu halaman."
        help="Mulai dari panduan di bawah jika website baru dipasang. Perubahan konten tampil setelah disimpan."
        actions={
          <ButtonLink href="/dashboard/products" size="sm">
            <Icon name="package" size={14} />
            Kelola produk
          </ButtonLink>
        }
      />

      {productsError && <StatusAlert tone="error">{productsError}</StatusAlert>}
      {contentError && <StatusAlert tone="error">Profil usaha belum dapat dimuat.</StatusAlert>}

      <Reveal>
        <div className="relative overflow-hidden rounded-2xl bg-brand-700 px-5 py-5 text-white shadow-soft-lg sm:px-6">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl"
          />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="font-label text-label-sm uppercase text-brand-100">
                {today}
              </span>
              <h2 className="mt-1 font-display text-headline-md font-bold">
                Selamat datang di panel Nur&apos;Qulbi
              </h2>
              <p className="mt-1 max-w-md font-body text-body-sm text-white/80">
                Perbarui konten dengan teliti — pengunjung melihat perubahan setelah halaman website di-refresh.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ButtonLink
                href="/dashboard/content"
                size="sm"
                variant="ghost"
                className="border border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              >
                <Icon name="edit" size={14} />
                Edit profil
              </ButtonLink>
              <ButtonLink
                href="/"
                target="_blank"
                size="sm"
                variant="ghost"
                className="bg-white text-brand-700 hover:bg-brand-50"
              >
                <Icon name="external-link" size={14} />
                Lihat website
              </ButtonLink>
            </div>
          </div>
        </div>
      </Reveal>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total produk"
          value={loading ? "—" : products.length}
          icon={<Icon name="package" size={16} />}
        />
        <StatCard
          label="Dipublikasikan"
          value={loading ? "—" : published}
          icon={<Icon name="check" size={16} />}
          hint="Tampil di website"
        />
        <StatCard
          label="Draf"
          value={loading ? "—" : draft}
          icon={<Icon name="edit" size={16} />}
          hint="Belum tampil di website"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <AdminSectionCard
          title="Panduan mengelola website"
          description="Ikuti langkah ini agar website siap dilihat calon pelanggan."
          icon="sparkles"
          contentClassName="p-3 sm:p-3"
        >
          <ol className="space-y-1">
            {GUIDE_STEPS.map((step, index) => (
              <li key={step.title}>
                <Link
                  href={step.href}
                  className="focus-ring group flex items-start gap-3 rounded-xl px-2.5 py-2.5 transition-colors hover:bg-canvas"
                >
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 font-label text-label-sm font-bold text-brand-700">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 font-headline text-title-sm font-semibold text-ink">
                      <Icon name={step.icon} size={14} className="text-brand-500" />
                      {step.title}
                    </span>
                    <span className="mt-0.5 block font-body text-body-sm leading-5 text-ink-variant">
                      {step.description}
                    </span>
                  </span>
                  <Icon
                    name="arrow-right"
                    size={14}
                    className="mt-1 shrink-0 text-brand-400 transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </AdminSectionCard>

        <AdminSectionCard
          title="Profil usaha"
          description="Ringkasan informasi yang tampil di website."
          icon="restaurant"
        >
          <p className="font-headline text-title-md font-bold text-ink">
            {content?.businessName ?? (contentError ? "Profil belum tersedia" : "Memuat...")}
          </p>
          <p className="mt-1 font-body text-body-sm leading-5 text-ink-variant">
            {content?.address ?? "Alamat belum diisi"}
          </p>
          <p className="font-body text-body-sm text-ink-variant">
            {content?.operatingHours ?? "Jam operasional belum diisi"}
          </p>
          <Link
            href="/dashboard/content"
            className="focus-ring mt-3 inline-flex items-center gap-1 font-label text-label-sm uppercase text-brand-600 hover:text-brand-800"
          >
            Edit profil
            <Icon name="arrow-right" size={13} />
          </Link>
        </AdminSectionCard>
      </div>
    </div>
  );
}
