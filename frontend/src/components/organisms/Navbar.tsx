"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const toggleRef = useRef<HTMLButtonElement>(null);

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
    const initialQuery =
      pathname === "/"
        ? new URLSearchParams(window.location.search).get("q") ?? ""
        : "";
    setQuery(initialQuery);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function scrollToMenu() {
    if (pathname !== "/") return;
    const target = document.getElementById("paket");
    if (target) {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }

  function handleSearch(value: string) {
    setQuery(value);
    if (pathname === "/") {
      window.dispatchEvent(new CustomEvent("nurqulbi:search", { detail: value }));
    }
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (pathname !== "/") {
      setOpen(false);
      router.push(term ? `/?q=${encodeURIComponent(term)}#paket` : "/#paket");
      return;
    }
    window.dispatchEvent(new CustomEvent("nurqulbi:search", { detail: term }));
    setOpen(false);
    scrollToMenu();
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        scrolled
          ? "border-b border-hairline bg-white/90 shadow-[0_14px_40px_-24px_rgba(0,64,42,.35)] backdrop-blur-md"
          : "bg-canvas/80 backdrop-blur-sm"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-gutter-md md:px-gutter-lg lg:px-gutter-xl">
        <div className="flex min-w-0 items-center gap-3 lg:gap-7">
          <Link
            href="/"
            className="focus-ring group flex shrink-0 items-center gap-2 rounded-full"
            aria-label="Nur'Qulbi Catering Beranda"
          >
            <BrandCrest
              size={38}
              className="transition-transform duration-500 ease-surface-enter group-hover:-rotate-6 group-hover:scale-105"
            />
            <span className="hidden font-headline text-title-md font-bold text-brand-700 min-[360px]:block">
              Nur&apos;Qulbi
            </span>
          </Link>

          <nav aria-label="Navigasi utama" className="ml-1 hidden items-center gap-0.5 md:flex lg:gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.id;
              const secondary =
                item.id === "sejarah" || item.id === "testimoni" || item.id === "faq";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-full px-2.5 py-2 font-label text-label-sm uppercase transition-colors duration-300 lg:px-3",
                    secondary && "hidden lg:inline-flex",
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
                      "absolute inset-x-3 -bottom-0.5 h-0.5 origin-center rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all duration-300 ease-surface-enter",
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
            onSubmit={handleSearchSubmit}
            className="flex w-full max-w-[170px] items-center gap-2 rounded-full border border-hairline bg-white/80 px-3.5 py-2 transition-colors duration-300 focus-within:border-brand-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-100 xl:max-w-[240px]"
          >
            <Icon name="search" size={16} className="shrink-0 text-ink-variant" />
            <input
              type="search"
              aria-label="Cari menu catering"
              placeholder="Cari menu..."
              value={query}
              onFocus={scrollToMenu}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full min-w-0 border-0 bg-transparent p-0 font-body text-body-sm text-ink placeholder:text-ink-variant focus:outline-none focus:ring-0 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleSearch("")}
                aria-label="Hapus pencarian"
                className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-ink-variant transition-colors hover:bg-warmstone hover:text-ink"
              >
                <Icon name="close" size={12} />
              </button>
            )}
          </form>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/products"
            aria-label="Katalog produk"
            className="focus-ring group relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-brand-600 px-3 py-2 text-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-lift sm:px-4"
          >
            <Icon name="restaurant" size={16} />
            <span className="hidden font-label text-label-sm uppercase sm:inline">Katalog</span>
            <span className="shine-layer" aria-hidden />
          </Link>

          <button
            ref={toggleRef}
            type="button"
            aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
            className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-white/80 text-ink transition-all duration-300 hover:-rotate-3 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 lg:hidden"
          >
            <Icon name={open ? "close" : "menu"} size={20} />
          </button>
        </div>
      </div>

      {open &&
        createPortal(
          <button
            type="button"
            tabIndex={-1}
            aria-label="Tutup menu navigasi"
            onClick={() => setOpen(false)}
            className="fixed inset-0 top-16 z-[45] cursor-default bg-ink/25 backdrop-blur-[2px] lg:hidden"
          />,
          document.body
        )}

      {open && (
        <div
          id="mobile-nav"
          className="relative z-10 max-h-[calc(100dvh-4rem)] animate-slide-down overflow-y-auto overscroll-contain rounded-b-3xl border-t border-hairline bg-white/95 px-gutter-md pb-5 pt-4 shadow-soft-lg backdrop-blur-xl md:px-gutter-lg lg:hidden"
        >
          <form
            role="search"
            onSubmit={handleSearchSubmit}
            className="mb-4 flex items-center gap-2 rounded-full border border-hairline bg-canvas px-3.5 py-2.5 focus-within:border-brand-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-100"
          >
            <Icon name="search" size={17} className="shrink-0 text-ink-variant" />
            <input
              type="search"
              aria-label="Cari menu catering"
              placeholder="Cari menu..."
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full min-w-0 border-0 bg-transparent p-0 font-body text-body-sm text-ink placeholder:text-ink-variant focus:outline-none focus:ring-0 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleSearch("")}
                aria-label="Hapus pencarian"
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-ink-variant transition-colors hover:bg-warmstone hover:text-ink"
              >
                <Icon name="close" size={14} />
              </button>
            )}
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
                    "group flex items-center justify-between rounded-xl px-3.5 py-2.5 font-label text-label-sm uppercase transition-all duration-300",
                    isActive
                      ? "bg-brand-50 text-brand-700"
                      : "text-ink-variant hover:bg-warmstone hover:text-ink"
                  )}
                >
                  {item.label}
                  <Icon
                    name={isActive ? "check" : "chevron-right"}
                    size={15}
                    className={cn(
                      "shrink-0 transition-transform duration-300",
                      isActive
                        ? "text-brand-600"
                        : "text-outline opacity-60 group-hover:translate-x-0.5 group-hover:opacity-100"
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <Link
            href="/products"
            onClick={() => setOpen(false)}
            className="focus-ring group relative mt-3 inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-brand-600 px-5 py-3 font-label text-label-sm uppercase text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-lift"
          >
            <Icon name="restaurant" size={16} />
            Lihat katalog lengkap
            <Icon
              name="arrow-right"
              size={15}
              className="transition-transform duration-300 group-hover:translate-x-0.5"
            />
            <span className="shine-layer" aria-hidden />
          </Link>
        </div>
      )}
    </header>
  );
}

export function BrandCrest({
  size,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size ?? 40}
      height={size ?? 40}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn(
        size == null && "h-10 w-10 md:h-11 md:w-11 lg:h-12 lg:w-12",
        className
      )}
    >
      <circle cx="24" cy="24" r="24" fill="#00704A" />
      <circle cx="24" cy="24" r="21.5" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="1.2" />
      <path
        d="M12 33.5V17L23 33.5V17"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="34.5" cy="25" r="7.7" stroke="#FFFFFF" strokeWidth="3.6" />
      <path
        d="M39.6 30.2 43 33.8"
        stroke="#FFFFFF"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M33.6 6.7c3.8-1.8 7.2.4 7.3 4.1-3.9 1.5-7.3-.7-7.3-4.1Z"
        fill="#D4A548"
      />
      <path d="M34.8 11.7 39.7 7.4" stroke="#FFF8E8" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
