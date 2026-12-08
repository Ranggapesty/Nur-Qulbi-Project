"use client";

import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef } from "react";
import { Input } from "@/components/atoms/Input";
import { cn } from "@/lib/utils";

interface BaseProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
}

export interface FormFieldProps extends BaseProps, InputHTMLAttributes<HTMLInputElement> {
  multiline?: false;
}

export interface FormTextareaFieldProps
  extends BaseProps,
    TextareaHTMLAttributes<HTMLTextAreaElement> {
  multiline?: true;
}

export const FormField = forwardRef<HTMLInputElement, FormFieldProps>(
  ({ label, error, hint, required, id, className, ...props }, ref) => {
    const fieldId = id ?? props.name;
    return (
      <div className={cn("space-y-1.5", className)}>
        <label
          htmlFor={fieldId}
          className="block font-label text-label-sm uppercase tracking-widest text-ink-variant"
        >
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
        <Input
          ref={ref}
          id={fieldId}
          invalid={!!error}
          required={required}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          {...props}
        />
        {error && (
          <p id={`${fieldId}-error`} className="text-xs text-red-600">
            {error}
          </p>
        )}
        {!error && hint && <p className="font-body text-body-sm text-ink-variant">{hint}</p>}
      </div>
    );
  }
);
FormField.displayName = "FormField";

export const FormTextareaField = forwardRef<HTMLTextAreaElement, FormTextareaFieldProps>(
  ({ label, error, hint, required, id, className, ...props }, ref) => {
    const fieldId = id ?? props.name;
    return (
      <div className={cn("space-y-1.5", className)}>
        <label
          htmlFor={fieldId}
          className="block font-label text-label-sm uppercase tracking-widest text-ink-variant"
        >
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
        <textarea
          ref={ref}
          id={fieldId}
          required={required}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          className={cn(
            "w-full rounded-sm border border-outline-variant bg-white px-3 py-2 font-body text-body-md text-ink",
            "placeholder:text-ink-variant focus:border-brand-600 focus:outline-none focus:ring-0",
            "disabled:cursor-not-allowed disabled:bg-warmstone",
            error && "border-red-500 focus:border-red-500 focus:ring-0"
          )}
          {...props}
        />
        {error && (
          <p id={`${fieldId}-error`} className="text-xs text-red-600">
            {error}
          </p>
        )}
        {!error && hint && <p className="font-body text-body-sm text-ink-variant">{hint}</p>}
      </div>
    );
  }
);
FormTextareaField.displayName = "FormTextareaField";
