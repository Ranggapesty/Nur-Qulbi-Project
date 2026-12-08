"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon, IconName } from "@/components/atoms/Icon";
import { TOKEN_STORAGE_KEY, SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { BrandCrest } from "./Navbar";

interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

const items: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: "check" },
  { href: "/dashboard/products", label: "Products", icon: "image" },
  { href: "/dashboard/content", label: "Content", icon: "edit" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    router.replace("/login");
  }

  return (
    <aside className="flex w-full flex-col border-b border-outline-variant/40 bg-white md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="flex h-16 items-center gap-2 border-b border-outline-variant/40 px-5">
        <BrandCrest size={32} />
        <div>
          <p className="font-headline text-title-md font-bold text-brand-600">{SITE.name}</p>
          <p className="label-caps text-ink-variant">Admin Dashboard</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Admin">
        {items.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-full px-4 py-2.5 font-label text-label-sm uppercase tracking-widest transition-colors duration-state-change",
                active
                  ? "bg-brand-600 text-white shadow-ambient-emerald"
                  : "text-ink-variant hover:bg-mint hover:text-brand-700"
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 border-t border-outline-variant/40 p-3">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-full px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-ink-variant transition-colors hover:bg-mint hover:text-brand-700"
        >
          <Icon name="external-link" size={18} />
          View website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-full px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-red-600 transition-colors hover:bg-red-50"
        >
          <Icon name="close" size={18} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
