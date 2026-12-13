import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface AdminPageHeaderProps {
  title: string;
  description?: string;
  help?: string;
  actions?: ReactNode;
  className?: string;
}

export function AdminPageHeader({
  title,
  description,
  help,
  actions,
  className,
}: AdminPageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between",
        className
      )}
    >
      <div className="max-w-2xl">
        <h1 className="font-display text-headline-md font-bold text-balance text-ink">
          {title}
        </h1>
        {description && (
          <p className="mt-1 font-body text-body-sm leading-6 text-ink-variant">{description}</p>
        )}
        {help && (
          <p className="mt-2 inline-flex items-start gap-1.5 rounded-lg bg-brand-50/80 px-3 py-2 font-body text-body-sm leading-5 text-brand-800">
            <span aria-hidden className="mt-0.5 shrink-0">
              ✦
            </span>
            {help}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
