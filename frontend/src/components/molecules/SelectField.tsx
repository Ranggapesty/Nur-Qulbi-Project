import { SelectHTMLAttributes, forwardRef } from "react";
import { Icon } from "@/components/atoms/Icon";
import { cn } from "@/lib/utils";

export interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ label, error, hint, required, id, name, className, children, ...props }, ref) => {
    const fieldId = id ?? name;
    const descriptionId = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;

    return (
      <div className={cn("space-y-1.5", className)}>
        <label
          htmlFor={fieldId}
          className="block font-label text-label-sm uppercase text-ink-variant"
        >
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
        <div className="relative">
          <select
            ref={ref}
            id={fieldId}
            name={name}
            required={required}
            aria-invalid={!!error || undefined}
            aria-describedby={descriptionId}
            className={cn(
              "h-11 w-full appearance-none rounded-md border bg-white/90 px-3.5 pr-10 font-body text-body-md text-ink shadow-[inset_0_1px_2px_rgba(24,29,25,0.03)] transition-all duration-200 ease-surface-enter",
              "focus:outline-none focus:ring-4",
              error
                ? "border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-100"
                : "border-outline-variant/80 hover:border-brand-200 focus:border-brand-500 focus:ring-brand-100",
              "disabled:cursor-not-allowed disabled:bg-warmstone disabled:text-ink-variant"
            )}
            {...props}
          >
            {children}
          </select>
          <Icon
            name="chevron-down"
            size={17}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-variant"
          />
        </div>
        {error && (
          <p id={`${fieldId}-error`} className="animate-slide-down font-body text-body-sm text-red-600">
            {error}
          </p>
        )}
        {!error && hint && (
          <p id={`${fieldId}-hint`} className="font-body text-body-sm text-ink-variant">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

SelectField.displayName = "SelectField";
