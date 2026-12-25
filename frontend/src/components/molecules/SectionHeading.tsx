import { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
  className?: string;
  titleClassName?: string;
  children?: ReactNode;
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = "left",
  as: Tag = "h2",
  className,
  titleClassName,
  children,
}: SectionHeadingProps) {
  const Heading = Tag as ElementType;

  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      {eyebrow && (
        <span
          className={cn(
            "inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-[0.18em] text-brand-600",
            align === "center" && "justify-center"
          )}
        >
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand-500" />
          {eyebrow}
        </span>
      )}
      <Heading
        id={id}
        className={cn(
          "mt-2.5 font-display text-headline-lg font-bold text-balance text-ink",
          titleClassName
        )}
      >
        {title}
      </Heading>
      {description && (
        <p className="mt-3 font-body text-body-md text-ink-variant text-pretty">
          {description}
        </p>
      )}
      {children}
    </div>
  );
}
