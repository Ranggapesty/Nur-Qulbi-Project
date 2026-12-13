import { ReactNode } from "react";
import { Icon } from "@/components/atoms/Icon";
import { cn } from "@/lib/utils";

export function HelpText({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-start gap-1.5 font-body text-body-sm leading-5 text-ink-variant",
        className
      )}
    >
      <Icon name="info" size={14} className="mt-0.5 shrink-0 text-brand-500" />
      <span>{children}</span>
    </p>
  );
}
