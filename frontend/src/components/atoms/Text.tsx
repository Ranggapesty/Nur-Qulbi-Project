import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "h1" | "h2" | "h3" | "h4" | "body" | "small" | "caption";

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "label";
  variant?: Variant;
}

const variantClasses: Record<Variant, string> = {
  h1: "font-display text-display-md font-bold text-balance text-ink",
  h2: "font-display text-headline-lg font-bold text-balance text-ink",
  h3: "font-headline text-headline-md font-semibold text-ink",
  h4: "font-headline text-title-md font-semibold text-ink",
  body: "font-body text-body-md text-ink-variant",
  small: "font-body text-body-sm text-ink-variant",
  caption: "font-label text-label-sm text-ink-variant",
};

const defaultTag: Record<Variant, TextProps["as"]> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  body: "p",
  small: "p",
  caption: "span",
};

export const Text = forwardRef<HTMLElement, TextProps>(
  ({ className, variant = "body", as, children, ...props }, ref) => {
    const Tag = (as ?? defaultTag[variant]) ?? "p";
    return (
      <Tag ref={ref as never} className={cn(variantClasses[variant], className)} {...props}>
        {children}
      </Tag>
    );
  }
);

Text.displayName = "Text";
