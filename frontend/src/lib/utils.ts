import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { API_URL } from "@/services/apiClient";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-lg",
            "display-md",
            "display-lg-mobile",
            "headline-lg",
            "headline-md",
            "title-md",
            "title-sm",
            "body-md",
            "body-sm",
            "label-lg",
            "label-sm",
            "mono-sm",
          ],
        },
      ],
      "font-family": [
        {
          font: ["display", "headline", "body", "title", "label", "mono", "sans"],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatRupiah(value: number | null | undefined): string {
  if (value === null || value === undefined) return "Hubungi kami";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function parseRupiahInput(value: string | number | null | undefined): string {
  return String(value ?? "")
    .replace(/\D/g, "")
    .replace(/^0+(?=\d)/, "");
}

export function formatRupiahInput(value: string | number | null | undefined): string {
  const digits = parseRupiahInput(value);
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatDate(value: string | Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function getMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;

  try {
    const url = new URL(path, API_URL);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function getMediaSrcSet(path: string | null | undefined): string | null {
  if (!path || !path.startsWith("/uploads/") || !/\.webp$/i.test(path)) return null;

  const masterUrl = getMediaUrl(path);
  if (!masterUrl) return null;

  const baseUrl = masterUrl.replace(/\.webp$/i, "");
  const variants = [320, 640, 1200].map((width) => `${baseUrl}-${width}.webp ${width}w`);
  return [...variants, `${masterUrl} 1920w`].join(", ");
}

export function getExternalUrl(value: string | null | undefined): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function getWhatsAppUrl(
  number: string | null | undefined,
  message?: string
): string | null {
  if (!number) return null;

  let phone = number.replace(/\D/g, "");
  if (phone.startsWith("0")) phone = `62${phone.slice(1)}`;
  else if (phone.startsWith("8")) phone = `62${phone}`;
  if (phone.length < 8) return null;

  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${phone}${query}`;
}

export function getProductOrderUnit(category: string | null): string {
  if (category === "boxed-meal" || category === "snack") return "box";
  if (category === "buffet" || category === "catering") return "porsi";
  return "paket";
}
