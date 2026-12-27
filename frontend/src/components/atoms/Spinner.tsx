import { cn } from "@/lib/utils";

type Size = "sm" | "md" | "lg";

export interface SpinnerProps {
  size?: Size;
  className?: string;
  label?: string;
}

const sizeClasses: Record<Size, string> = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-[3px]",
  lg: "h-12 w-12 border-4",
};

export function Spinner({ size = "md", className, label = "Loading" }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        "inline-block animate-spin rounded-full border-brand-600 border-t-transparent",
        sizeClasses[size],
        className
      )}
    />
  );
}
