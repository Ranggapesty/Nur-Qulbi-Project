"use client";

import { InputHTMLAttributes, useId, useState } from "react";
import { Input } from "@/components/atoms/Input";
import { Icon } from "@/components/atoms/Icon";
import { cn } from "@/lib/utils";

interface PasswordFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "id"> {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  showStrength?: boolean;
  id?: string;
}

function getPasswordStrength(password: string) {
  const checks = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ];
  const score = checks.filter(Boolean).length;

  if (score <= 1) {
    return { score, label: "Lemah", bar: "bg-red-400", text: "text-red-600" };
  }
  if (score === 2) {
    return { score, label: "Cukup", bar: "bg-gold", text: "text-amber-700" };
  }
  if (score === 3) {
    return { score, label: "Kuat", bar: "bg-brand-500", text: "text-brand-700" };
  }
  return { score, label: "Sangat kuat", bar: "bg-brand-600", text: "text-brand-700" };
}

export function PasswordField({
  label,
  error,
  hint,
  required,
  showStrength = false,
  id,
  name,
  className,
  value,
  ...props
}: PasswordFieldProps) {
  const autoId = useId();
  const fieldId = id ?? name ?? autoId;
  const [visible, setVisible] = useState(false);
  const passwordValue = typeof value === "string" ? value : "";
  const strength = getPasswordStrength(passwordValue);

  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={fieldId}
        className="block font-label text-label-sm uppercase text-ink-variant"
      >
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      <div className="group relative">
        <Input
          id={fieldId}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          invalid={!!error}
          required={required}
          aria-describedby={error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined}
          className={cn(
            "pr-12",
            error
              ? "border-red-400 bg-red-50/40 focus:border-red-500 focus:ring-red-100"
              : "border-outline-variant/80 bg-white/90 focus:border-brand-500 focus:ring-brand-100"
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="focus-ring absolute inset-y-0 right-1.5 my-auto grid h-8 w-8 place-items-center rounded-full text-ink-variant transition-all duration-200 hover:bg-brand-50 hover:text-brand-700 active:scale-95"
          aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          aria-pressed={visible}
          aria-controls={fieldId}
        >
          <Icon name={visible ? "eye-off" : "eye"} size={18} />
        </button>
      </div>

      {showStrength && passwordValue.length > 0 && (
        <div className="animate-slide-down space-y-1.5 pt-0.5">
          <div className="flex items-center gap-1.5" aria-hidden>
            {[0, 1, 2, 3].map((index) => (
              <span
                key={index}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-all duration-300 ease-surface-enter",
                  index < strength.score ? strength.bar : "bg-brand-100"
                )}
              />
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 font-body text-body-sm">
            <span className="text-ink-variant">Kekuatan kata sandi</span>
            <span className={cn("font-label text-label-sm uppercase", strength.text)}>
              {strength.label}
            </span>
          </div>
        </div>
      )}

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
