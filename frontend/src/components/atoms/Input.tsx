import { InputHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        "h-11 w-full rounded-md border border-outline-variant/80 bg-white/90 px-3.5 font-body text-body-md text-ink shadow-[inset_0_1px_2px_rgba(24,29,25,0.03)] transition-all duration-200 ease-surface-enter",
        "placeholder:text-ink-variant/70 hover:border-brand-200 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100",
        "disabled:cursor-not-allowed disabled:bg-warmstone disabled:text-ink-variant",
        invalid && "border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-100",
        className
      )}
      {...props}
    />
  )
);

Input.displayName = "Input";
