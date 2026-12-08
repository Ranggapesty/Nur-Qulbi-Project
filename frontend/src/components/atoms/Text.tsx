import { HTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "h1" | "h2" | "h3" | "h4" | "body" | "small" | "caption";

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span" | "label";
  variant?: Variant;
}

const variantClasses: Record<Variant, string> = {
  h1: "text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900",
  h2: "text-2xl sm:text-3xl font-bold tracking-tight text-gray-900",
  h3: "text-xl sm:text-2xl font-semibold text-gray-900",
  h4: "text-lg font-semibold text-gray-900",
  body: "text-base leading-relaxed text-gray-600",
  small: "text-sm leading-relaxed text-gray-600",
  caption: "text-xs text-gray-500",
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
