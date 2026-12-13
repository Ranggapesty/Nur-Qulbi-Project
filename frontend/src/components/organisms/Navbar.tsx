"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Icon } from "@/components/atoms/Icon";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "paket", href: "/#paket", label: "MENU" },
  { id: "sejarah", href: "/#sejarah", label: "SEJARAH" },
  { id: "galeri", href: "/#galeri", label: "GALERI" },
  { id: "testimoni", href: "/#testimoni", label: "TESTIMONI" },
  { id: "faq", href: "/#faq", label: "FAQ" },
  { id: "peminat", href: "/#peminat", label: "PESAN" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let frame = 0;

    function update() {
      setScrolled(window.scrollY > 10);
      if (pathname !== "/") {
        setActive("");
        return;
      }

      let current = "";
      for (const item of NAV_ITEMS) {
        const element = document.getElementById(item.id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= 150) current = item.id;
      }
      setActive(current);
    }

    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  function handleSearch(value: string) {
    window.dispatchEvent(new CustomEvent("nurqulbi:search", { detail: value }));
    if (pathname !== "/") router.push("/#paket");
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        scrolled
          ? "border-b border-hairline bg-white/85 shadow-soft backdrop-blur-md"
          : "bg-canvas/70 backdrop-blur-sm"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-gutter-md md:px-gutter-lg lg:px-gutter-xl">
        <div className="flex min-w-0 items-center gap-4 lg:gap-8">
          <Link
            href="/"
            className="focus-ring flex shrink-0 items-center gap-2 rounded-full"
            aria-label="Nur'Qulbi Catering Beranda"
          >
            <BrandCrest size={38} />
            <span className="hidden font-headline text-title-md font-bold text-brand-700 sm:block">
              Nur&apos;Qulbi
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.id;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-full px-3 py-2 font-label text-label-sm uppercase tracking-wider transition-colors duration-300",
                    isActive
                      ? "text-brand-700"
                      : "text-ink-variant hover:bg-brand-50/70 hover:text-brand-700"
                  )}
                  aria-current={isActive ? "location" : undefined}
                >
                  {item.label}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand-600 transition-all duration-300",
                      isActive ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
                    )}
                  />
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden flex-1 justify-center lg:flex">
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full max-w-[220px] items-center gap-2 rounded-full border border-hairline bg-white/80 px-3.5 py-2 transition-colors duration-300 focus-within:border-brand-400 focus-within:bg-white xl:max-w-xs"
          >
            <Icon name="search" size={16} className="shrink-0 text-ink-variant" />
            <input
              type="search"
              aria-label="Cari menu catering"
              placeholder="Cari menu..."
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full border-0 bg-transparent p-0 font-body text-body-sm text-ink placeholder:text-ink-variant focus:outline-none focus:ring-0"
            />
          </form>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/products"
            className="focus-ring inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3.5 py-2 text-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-lift sm:px-4"
          >
            <Icon name="restaurant" size={16} />
            <span className="font-label text-label-sm uppercase tracking-wider">Katalog</span>
          </Link>

          <button
            type="button"
            aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
            className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-white/80 text-ink transition-colors duration-300 hover:bg-brand-50 hover:text-brand-700 lg:hidden"
          >
            <Icon name={open ? "close" : "menu"} size={20} />
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="animate-slide-down border-t border-hairline bg-white/95 px-gutter-md py-4 backdrop-blur-md md:px-gutter-lg lg:hidden"
        >
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="mb-4 flex items-center gap-2 rounded-full border border-hairline bg-canvas px-3.5 py-2.5 focus-within:border-brand-400 focus-within:bg-white"
          >
            <Icon name="search" size={17} className="shrink-0 text-ink-variant" />
            <input
              type="search"
              aria-label="Cari menu catering"
              placeholder="Cari menu..."
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full border-0 bg-transparent p-0 font-body text-body-sm text-ink placeholder:text-ink-variant focus:outline-none focus:ring-0"
            />
          </form>

          <nav aria-label="Navigasi seluler" className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.id;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3.5 py-2.5 font-label text-label-sm uppercase tracking-wider transition-colors",
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-ink-variant hover:bg-warmstone hover:text-ink"
                  )}
                >
                  {item.label}
                  {isActive && <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/products"
            onClick={() => setOpen(false)}
            className="focus-ring mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-5 py-3 font-label text-label-sm uppercase tracking-wider text-white transition-colors hover:bg-brand-700"
          >
            <Icon name="restaurant" size={16} />
            Lihat katalog lengkap
          </Link>
        </div>
      )}
    </header>
  );
}

export function BrandCrest({ size }: { size?: number }) {
  return (
    <svg
      width={size ?? 40}
      height={size ?? 40}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={size == null ? "h-10 w-10 md:h-11 md:w-11 lg:h-12 lg:w-12" : undefined}
    >
      <circle cx="24" cy="24" r="24" fill="#00704A" />
      <circle cx="24" cy="24" r="20" stroke="#FFFFFF" strokeWidth="1.5" />
      <path
        d="M24 11C19.5 16 17 20.5 17 25.5C17 29.6 20.1 33 24 33C27.9 33 31 29.6 31 25.5C31 20.5 28.5 16 24 11Z"
        fill="#FFFFFF"
      />
      <path
        d="M24 16V31M24 22L28 19M24 26L20 23"
        stroke="#00704A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="12" cy="24" r="1.5" fill="#FFFFFF" />
      <circle cx="36" cy="24" r="1.5" fill="#FFFFFF" />
    </svg>
  );
}
