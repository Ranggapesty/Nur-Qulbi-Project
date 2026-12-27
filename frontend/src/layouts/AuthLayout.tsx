import { ReactNode } from "react";
import Link from "next/link";
import { SITE } from "@/lib/constants";
import { BrandCrest } from "@/components/organisms/Navbar";
import { Icon } from "@/components/atoms/Icon";
import { cn } from "@/lib/utils";

export type AuthStep = 1 | 2 | 3;

interface AuthLayoutProps {
  children: ReactNode;
  step?: AuthStep;
}

const AUTH_STEPS = ["Email", "Kode", "Sandi"] as const;

function AuthStepper({ currentStep }: { currentStep: AuthStep }) {
  return (
    <ol className="mb-6 flex items-start gap-2.5" aria-label="Langkah reset kata sandi">
      {AUTH_STEPS.map((label, index) => {
        const stepNumber = (index + 1) as AuthStep;
        const active = currentStep === stepNumber;
        const done = currentStep > stepNumber;

        return (
          <li key={label} className="flex-1" aria-current={active ? "step" : undefined}>
            <span
              aria-hidden
              className={cn(
                "block h-1.5 rounded-full transition-all duration-500 ease-surface-enter",
                done || active
                  ? "bg-gradient-to-r from-brand-500 to-brand-400 shadow-[0_0_12px_rgba(0,145,85,0.25)]"
                  : "bg-brand-100"
              )}
            />
            <span className="mt-1.5 flex items-center gap-1.5">
              {done ? (
                <span className="grid h-4 w-4 place-items-center rounded-full bg-brand-600 text-white">
                  <Icon name="check" size={10} />
                </span>
              ) : (
                <span
                  className={cn(
                    "grid h-4 w-4 place-items-center rounded-full border text-[9px] font-bold transition-colors duration-300",
                    active
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-brand-100 text-ink-variant"
                  )}
                >
                  {stepNumber}
                </span>
              )}
              <span
                className={cn(
                  "font-label text-[10px] uppercase tracking-wider transition-colors duration-300",
                  active ? "text-brand-700" : done ? "text-brand-600" : "text-ink-variant"
                )}
              >
                {label}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function AuthLayout({ children, step }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-canvas px-4 py-8 sm:py-12">
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-70" />
      <div
        aria-hidden
        className="aurora-blob pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl"
      />
      <div
        aria-hidden
        className="animate-pulse-glow pointer-events-none absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-gold/15 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-brand-100/70 blur-3xl"
      />

      <main className="relative mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center">
        <Link
          href="/"
          className="group mx-auto mb-6 flex animate-reveal-up items-center gap-2.5 rounded-lg px-2 py-1 focus-ring"
        >
          <span className="relative grid h-12 w-12 place-items-center rounded-lg bg-white shadow-soft ring-1 ring-brand-100 transition-transform duration-500 ease-surface-enter group-hover:-rotate-6 group-hover:scale-105">
            <BrandCrest size={40} />
          </span>
          <span className="leading-tight">
            <span className="block font-headline text-title-md font-bold text-brand-700">
              {SITE.name}
            </span>
            <span className="label-caps text-[10px] text-ink-variant">Panel Admin</span>
          </span>
        </Link>

        <div className="relative animate-reveal-up rounded-xl border border-white/80 bg-white/90 p-6 shadow-soft-lg backdrop-blur-xl sm:p-8">
          <span
            aria-hidden
            className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/70 to-transparent"
          />
          {step && <AuthStepper currentStep={step} />}
          {children}
        </div>

        <p className="relative mt-6 flex items-center justify-center gap-1.5 text-center font-body text-body-sm text-ink-variant">
          <Icon name="lock" size={13} className="text-brand-500" />
          Akses khusus admin {SITE.name}.
        </p>
      </main>
    </div>
  );
}
