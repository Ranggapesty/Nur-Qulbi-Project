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
        <Input
          ref={ref}
          id={fieldId}
          invalid={!!error}
          required={required}
          aria-describedby={descriptionId}
          {...props}
        />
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
FormField.displayName = "FormField";

export const FormTextareaField = forwardRef<HTMLTextAreaElement, FormTextareaFieldProps>(
  ({ label, error, hint, required, id, className, ...props }, ref) => {
    const fieldId = id ?? props.name;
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
        <textarea
          ref={ref}
          id={fieldId}
          required={required}
          aria-describedby={descriptionId}
          className={cn(
            "w-full rounded-md border border-outline-variant/80 bg-white/90 px-3.5 py-2.5 font-body text-body-md text-ink transition-all duration-200 ease-surface-enter",
            "placeholder:text-ink-variant/70 hover:border-brand-200 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100",
            "disabled:cursor-not-allowed disabled:bg-warmstone",
            error && "border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-100"
          )}
          {...props}
        />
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
FormTextareaField.displayName = "FormTextareaField";
