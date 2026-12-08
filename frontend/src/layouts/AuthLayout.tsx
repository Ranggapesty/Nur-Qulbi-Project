import { ReactNode } from "react";
import Link from "next/link";
import { SITE } from "@/lib/constants";
import { BrandCrest } from "@/components/organisms/Navbar";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-white px-4 py-12">
      {/* mint backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-mint"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-warmstone"
      />

      <Link href="/" className="relative mb-8 flex items-center gap-2">
        <BrandCrest size={40} />
        <span className="font-headline text-title-md font-bold text-brand-600">
          {SITE.name}
        </span>
      </Link>

      <div className="relative w-full max-w-md rounded-xl border border-outline-variant/40 bg-white p-8 shadow-card-stone">
        {children}
      </div>

      <p className="relative mt-6 text-center font-body text-body-sm text-ink-variant">
        Admin access only. Unauthorized use is prohibited.
      </p>
    </div>
  );
}
