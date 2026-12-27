import { ReactNode } from "react";
import { Icon, IconName } from "@/components/atoms/Icon";
import { cn } from "@/lib/utils";

export type StatusAlertTone = "error" | "success" | "info";

export interface StatusAlertProps {
  tone?: StatusAlertTone;
  children: ReactNode;
  className?: string;
}

const toneStyles: Record<StatusAlertTone, { box: string; iconBox: string; icon: IconName }> = {
  error: {
    box: "border-red-200 bg-red-50/90 text-red-700",
    iconBox: "bg-red-100 text-red-600",
    icon: "alert-circle",
  },
  success: {
    box: "border-brand-200 bg-brand-50/80 text-brand-800",
    iconBox: "bg-brand-100 text-brand-700",
    icon: "check-circle",
  },
  info: {
    box: "border-outline-variant/60 bg-canvas/80 text-ink-variant",
    iconBox: "bg-warmstone text-brand-600",
    icon: "info",
  },
};

export function StatusAlert({ tone = "error", children, className }: StatusAlertProps) {
  const style = toneStyles[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 font-body text-body-sm",
        "animate-slide-down shadow-[0_10px_30px_-18px_rgba(24,29,25,0.35)]",
        style.box,
        className
      )}
    >
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full",
          style.iconBox
        )}
      >
        <Icon name={style.icon} size={13} />
      </span>
      <span className="min-w-0 flex-1 leading-relaxed">{children}</span>
    </div>
  );
}
