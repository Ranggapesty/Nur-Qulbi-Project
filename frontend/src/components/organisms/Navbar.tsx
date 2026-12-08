"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/atoms/Icon";

export function Navbar() {
  const [open, setOpen] = useState(false);

  function handleSearch(value: string) {
    window.dispatchEvent(new CustomEvent("nurqulbi:search", { detail: value }));
  }

  return (
    <header className="relative z-20 w-full max-w-7xl mx-auto px-gutter-md md:px-gutter-lg lg:px-gutter-xl pt-gutter-md md:pt-gutter-lg pb-gutter-sm md:pb-gutter-md">
      <div className="flex items-center justify-between gap-gutter-sm md:gap-gutter-md">
        {/* Left: Brand Crest + Nav Links */}
        <div className="flex items-center gap-gutter-xl">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600 rounded-full"
            aria-label="Nur'Qulbi Catering Beranda"
          >
            <BrandCrest />
          </Link>

          <nav aria-label="Navigasi utama" className="hidden lg:flex items-center gap-gutter-xl">
            <Link
              href="/#paket"
              className="font-label text-label-sm uppercase text-ink hover:text-brand-600 transition-colors duration-state-change"
            >
              PRASMANAN
            </Link>
            <Link
              href="/#paket"
              className="font-label text-label-sm uppercase text-ink hover:text-brand-600 transition-colors duration-state-change"
            >
              NASI BOX
            </Link>
            <Link
              href="/products"
              className="font-label text-label-sm uppercase text-ink hover:text-brand-600 transition-colors duration-state-change"
            >
              MENU
            </Link>
          </nav>
        </div>

        {/* Center: Searchbar */}
        <div className="hidden md:block flex-1 max-w-xs lg:max-w-sm">
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center justify-between w-full border-b border-outline-variant pb-gutter-xs focus-within:border-brand-600 transition-colors duration-state-change ease-state-change"
          >
            <input
              type="search"
              aria-label="Cari menu catering"
              placeholder="CARI MENU"
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full bg-transparent border-0 p-0 font-label text-label-sm uppercase text-ink placeholder:text-ink-variant focus:ring-0"
            />
            <button
              type="submit"
              aria-label="Cari"
              className="text-ink-variant hover:text-brand-600 transition-colors duration-state-change ease-state-change"
            >
              <Icon name="search" size={18} />
            </button>
          </form>
        </div>

        {/* Right: Catalog Link + Menu Toggle */}
        <div className="flex items-center gap-gutter-sm md:gap-gutter-md">
          <Link
            href="/products"
            className="inline-flex items-center gap-gutter-xs rounded-full bg-surface-low px-gutter-sm md:px-gutter-md py-gutter-xs text-brand-600 shadow-sm transition-all duration-state-change ease-state-change hover:bg-brand-600 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            <Icon name="restaurant" size={18} />
            <span className="font-label text-label-sm uppercase">KATALOG</span>
          </Link>

          <button
            type="button"
            aria-label="Buka menu navigasi"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-ink hover:bg-warmstone transition-colors duration-state-change"
          >
            <Icon name={open ? "close" : "menu"} size={22} />
          </button>
        </div>
      </div>

      {/* Collapsible Mobile / Tablet Drawer */}
      {open && (
        <div className="mt-gutter-sm md:mt-gutter-md p-gutter-md rounded-lg bg-warmstone border border-outline-variant lg:hidden">
          <div className="flex flex-col gap-gutter-md">
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="md:hidden flex items-center justify-between border-b border-outline-variant pb-gutter-xs"
            >
              <input
                type="search"
                aria-label="Cari menu catering"
                placeholder="CARI MENU"
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full bg-transparent border-0 p-0 font-label text-label-sm uppercase text-ink placeholder:text-ink-variant focus:ring-0"
              />
              <button type="submit" aria-label="Cari" className="text-ink-variant">
                <Icon name="search" size={18} />
              </button>
            </form>
            <nav
              aria-label="Navigasi seluler"
              className="flex items-center justify-between md:flex-wrap md:justify-start md:gap-gutter-lg gap-gutter-md"
            >
              <Link
                href="/#paket"
                onClick={() => setOpen(false)}
                className="font-label text-label-sm uppercase text-ink"
              >
                PRASMANAN
              </Link>
              <Link
                href="/#paket"
                onClick={() => setOpen(false)}
                className="font-label text-label-sm uppercase text-ink"
              >
                NASI BOX
              </Link>
              <Link
                href="/products"
                onClick={() => setOpen(false)}
                className="font-label text-label-sm uppercase text-ink"
              >
                MENU
              </Link>
            </nav>
          </div>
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
      className={size == null ? "w-10 h-10 md:w-11 md:h-11 lg:w-12 lg:h-12" : undefined}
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
