"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon, IconName } from "@/components/atoms/Icon";
import { SITE } from "@/lib/constants";
import { clearSession } from "@/lib/authSession";
import { cn } from "@/lib/utils";
import { BrandCrest } from "./Navbar";
import { inquiriesApi } from "@/features/inquiries/services/inquiriesApi";

interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const groups: NavGroup[] = [
  {
    title: "Utama",
    items: [
      { href: "/dashboard", label: "Ringkasan", icon: "layout-dashboard" },
      { href: "/dashboard/inquiries", label: "Kotak Masuk", icon: "inbox" },
    ],
  },
  {
    title: "Katalog",
    items: [{ href: "/dashboard/products", label: "Produk", icon: "package" }],
  },
  {
    title: "Konten",
    items: [
      { href: "/dashboard/content", label: "Profil Usaha", icon: "edit" },
      { href: "/dashboard/timeline", label: "Sejarah", icon: "sparkles" },
      { href: "/dashboard/gallery", label: "Galeri", icon: "image" },
      { href: "/dashboard/certificates", label: "Sertifikat", icon: "verified" },
      { href: "/dashboard/testimonials", label: "Testimoni", icon: "star" },
      { href: "/dashboard/faqs", label: "FAQ", icon: "info" },
    ],
  },
];

export interface AdminSidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export function AdminSidebar({ open = false, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [newInquiries, setNewInquiries] = useState<number>(0);

  useEffect(() => {
    let cancelled = false;
    inquiriesApi
      .list("new")
      .then((items) => {
        if (!cancelled) setNewInquiries(items.length);
      })
      .catch(() => {
        /* ignore badge errors */
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    onClose?.();
    // Close the mobile drawer whenever the route changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm md:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-hairline bg-white transition-transform duration-300 ease-out md:sticky md:top-0 md:z-30 md:h-screen md:w-64 md:max-w-none md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
        aria-label="Navigasi admin"
      >
        <div className="flex h-16 items-center gap-2.5 border-b border-hairline px-4">
          <BrandCrest size={32} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-headline text-title-md font-bold text-brand-700">
              {SITE.name}
            </p>
            <p className="label-caps text-ink-variant/70">Admin Panel</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="focus-ring grid h-8 w-8 place-items-center rounded-full text-ink-variant hover:bg-canvas md:hidden"
            aria-label="Tutup menu"
          >
            <Icon name="close" size={17} />
          </button>
        </div>

        <nav className="flex-1 space-y-3 overflow-y-auto p-3" aria-label="Admin">
          {groups.map((group) => (
            <div key={group.title}>
              <p className="px-3 pb-1 pt-1.5 font-label text-label-sm uppercase text-ink-variant/60">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        "focus-ring group flex items-center gap-2.5 rounded-xl px-3 py-2 font-body text-body-sm font-medium transition-all duration-200",
                        active
                          ? "bg-brand-600 text-white shadow-soft"
                          : "text-ink-variant hover:bg-brand-50 hover:text-brand-700"
                      )}
                      aria-current={active ? "page" : undefined}
                    >
                      <Icon
                        name={item.icon}
                        size={17}
                        className={cn(
                          "shrink-0 transition-transform duration-200 group-hover:scale-105",
                          active ? "text-white" : "text-brand-500"
                        )}
                      />
                      <span className="flex-1">{item.label}</span>
                      {item.href === "/dashboard/inquiries" && newInquiries > 0 && (
                        <span
                          className={cn(
                            "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold",
                            active ? "bg-white text-brand-700" : "bg-amber-100 text-amber-800"
                          )}
                        >
                          {newInquiries}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-0.5 border-t border-hairline p-3">
          <Link
            href="/"
            target="_blank"
            className="focus-ring flex items-center gap-2.5 rounded-xl px-3 py-2 font-body text-body-sm font-medium text-ink-variant transition-colors hover:bg-canvas hover:text-brand-700"
          >
            <Icon name="external-link" size={17} className="text-brand-500" />
            Lihat website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="focus-ring flex w-full items-center gap-2.5 rounded-xl px-3 py-2 font-body text-body-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <Icon name="log-out" size={17} />
            Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
