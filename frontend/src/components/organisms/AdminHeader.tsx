"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/atoms/Icon";
import { ChangePasswordDialog } from "@/components/organisms/ChangePasswordDialog";
import { AuthUser } from "@/types/database";
import { readSession } from "@/lib/authSession";

const TITLES: Record<string, string> = {
  "/dashboard": "Ringkasan",
  "/dashboard/products": "Produk",
  "/dashboard/products/new": "Produk Baru",
  "/dashboard/content": "Profil Usaha",
  "/dashboard/timeline": "Sejarah",
  "/dashboard/gallery": "Galeri",
  "/dashboard/certificates": "Sertifikat",
  "/dashboard/testimonials": "Testimoni",
  "/dashboard/faqs": "FAQ",
};

function resolveTitle(pathname: string) {
  if (TITLES[pathname]) return TITLES[pathname];
  if (pathname.startsWith("/dashboard/products/")) return "Detail Produk";
  const match = Object.keys(TITLES)
    .filter((key) => key !== "/dashboard" && pathname.startsWith(key))
    .sort((a, b) => b.length - a.length)[0];
  return match ? TITLES[match] : "Dasbor";
}

export function AdminHeader({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const title = resolveTitle(pathname);

  useEffect(() => {
    const session = readSession();
    if (session?.user) setUser(session.user);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-hairline bg-white/90 px-4 backdrop-blur-md sm:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          onClick={onMenu}
          className="focus-ring grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-variant hover:bg-canvas md:hidden"
          aria-label="Buka menu"
        >
          <Icon name="menu" size={19} />
        </button>
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 sm:flex">
            <span className="font-label text-label-sm uppercase text-ink-variant">
              Admin
            </span>
            <span aria-hidden className="text-ink-variant/30">
              /
            </span>
            <span className="truncate font-label text-label-sm uppercase text-brand-600">
              {title}
            </span>
          </nav>
          <p className="truncate font-headline text-title-md font-bold text-ink">{title}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link
          href="/"
          target="_blank"
          className="focus-ring hidden items-center gap-1.5 rounded-full border border-hairline px-3 py-1.5 font-label text-label-sm uppercase text-ink-variant transition-colors hover:border-brand-200 hover:text-brand-700 sm:inline-flex"
        >
          <Icon name="external-link" size={13} />
          Website
        </Link>
        <span aria-hidden className="hidden h-6 w-px bg-hairline sm:block" />
        <button
          type="button"
          onClick={() => setShowChangePassword(true)}
          className="focus-ring inline-flex items-center gap-1.5 rounded-full border border-hairline px-3 py-1.5 font-label text-label-sm uppercase text-ink-variant transition-colors hover:border-brand-200 hover:text-brand-700"
          title="Ubah Kata Sandi"
          aria-label="Ubah kata sandi"
        >
          <Icon name="lock" size={13} />
          <span className="hidden lg:inline">Ubah Kata Sandi</span>
        </button>
        {user && (
          <div className="flex items-center gap-2">
            <span className="hidden font-body text-body-sm text-ink-variant sm:block">
              {user.username}
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white ring-2 ring-brand-100">
              {user.username.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>
      {showChangePassword && (
        <ChangePasswordDialog onClose={() => setShowChangePassword(false)} />
      )}
    </header>
  );
}
