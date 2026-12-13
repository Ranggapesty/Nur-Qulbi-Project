import { ReactNode } from "react";
import { Icon, IconName } from "@/components/atoms/Icon";
import { HelpText } from "@/components/atoms/HelpText";
import { cn } from "@/lib/utils";

export interface AdminSectionCardProps {
  title: string;
  description?: string;
  help?: ReactNode;
  icon?: IconName;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function AdminSectionCard({
  title,
  description,
  help,
  icon,
  children,
  className,
  contentClassName,
}: AdminSectionCardProps) {
  return (
    <section className={cn("surface-card overflow-hidden", className)}>
      <header className="border-b border-hairline bg-canvas/60 px-4 py-3.5 sm:px-5">
        <div className="flex items-start gap-3">
          {icon && (
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600">
              <Icon name={icon} size={17} />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="font-headline text-title-md font-bold text-ink">{title}</h2>
            {description && (
              <p className="mt-0.5 font-body text-body-sm leading-5 text-ink-variant">
                {description}
              </p>
            )}
            {help && <HelpText className="mt-1.5">{help}</HelpText>}
          </div>
        </div>
      </header>
      <div className={cn("p-4 sm:p-5", contentClassName)}>{children}</div>
    </section>
  );
}
