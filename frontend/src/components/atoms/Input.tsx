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
        "h-10 w-full rounded-sm border border-outline-variant bg-white px-3 font-body text-body-md text-ink",
        "placeholder:text-ink-variant focus:border-brand-600 focus:outline-none focus:ring-0",
        "disabled:cursor-not-allowed disabled:bg-warmstone disabled:text-ink-variant",
        invalid && "border-red-500 focus:border-red-500 focus:ring-0",
        className
      )}
      {...props}
    />
  )
);

Input.displayName = "Input";
