"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { Text } from "@/components/atoms/Text";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: ReactNode;
  hint?: string;
  className?: string;
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

export function StatCard({ label, value, icon, hint, className }: StatCardProps) {
  const numeric = typeof value === "number";
  const [display, setDisplay] = useState<number | string>(numeric ? 0 : value);
  const frameRef = useRef<number>();

  useEffect(() => {
    if (!numeric) {
      setDisplay(value);
      return;
    }
    if (prefersReducedMotion()) {
      setDisplay(value);
      return;
    }

    const target = Number(value);
    const duration = 650;
    const start = performance.now();

    function tick(now: number) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) frameRef.current = requestAnimationFrame(tick);
    }

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [numeric, value]);

  return (
    <div
      className={cn(
        "group surface-card p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-soft-lg",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-label text-[11px] uppercase tracking-[.13em] text-ink-variant/70">
          {label}
        </span>
        {icon && (
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 transition-transform duration-300 group-hover:scale-105">
            {icon}
          </span>
        )}
      </div>
      <Text variant="h3" className="mt-2 font-headline text-[26px] font-bold tabular-nums text-ink">
        {display}
      </Text>
      {hint && (
        <span className="mt-0.5 block font-body text-body-sm text-ink-variant">{hint}</span>
      )}
    </div>
  );
}
