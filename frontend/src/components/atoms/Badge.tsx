import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Tone = "brand" | "success" | "warning" | "danger" | "neutral";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

const toneClasses: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-700 ring-brand-600/20",
  success: "bg-brand-50 text-brand-700 ring-brand-600/20",
  warning: "bg-gold/10 text-amber-800 ring-gold/30",
  danger: "bg-red-50 text-red-700 ring-red-600/20",
  neutral: "bg-canvas text-ink-variant ring-outline-variant/70",
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 font-body text-body-sm font-medium ring-1 ring-inset",
        toneClasses[tone],
        className
      )}
      {...props}
    />
  );
}
