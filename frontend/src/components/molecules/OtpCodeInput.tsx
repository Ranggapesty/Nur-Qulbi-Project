"use client";

import { ClipboardEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const LENGTH = 6;

interface OtpCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  name?: string;
  disabled?: boolean;
  /** Increment to replay the shake animation and brief red border. */
  errorPulse?: number;
}

export function OtpCodeInput({
  value,
  onChange,
  name = "code",
  disabled,
  errorPulse = 0,
}: OtpCodeInputProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const lastPulse = useRef(errorPulse);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    inputs.current[0]?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (errorPulse <= 0 || errorPulse === lastPulse.current) return;
    lastPulse.current = errorPulse;
    setHasError(true);
    const timer = window.setTimeout(() => setHasError(false), 650);
    return () => window.clearTimeout(timer);
  }, [errorPulse]);

  const digits = Array.from({ length: LENGTH }, (_, index) => value[index] ?? "");

  function applyDigits(startIndex: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (!clean) return;
    const next = [...digits];
    for (let i = 0; i < clean.length && startIndex + i < LENGTH; i += 1) {
      next[startIndex + i] = clean[i];
    }
    onChange(next.join("").slice(0, LENGTH));
    inputs.current[Math.min(LENGTH - 1, startIndex + clean.length)]?.focus();
  }

  function handleChange(index: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      onChange(next.join(""));
      return;
    }
    applyDigits(index, clean);
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
      } else if (index > 0) {
        next[index - 1] = "";
        inputs.current[index - 1]?.focus();
      }
      onChange(next.join(""));
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < LENGTH - 1) {
      event.preventDefault();
      inputs.current[index + 1]?.focus();
    }
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const clean = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, LENGTH);
    if (!clean) return;
    onChange(clean);
    inputs.current[Math.min(LENGTH - 1, clean.length)]?.focus();
  }

  return (
    <div
      role="group"
      aria-label="Kode reset 6 digit"
      className={cn("flex items-center justify-between gap-2 sm:gap-3", hasError && "animate-shake")}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputs.current[index] = el;
          }}
          name={`${name}-${index + 1}`}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          pattern="[0-9]*"
          maxLength={LENGTH}
          value={digit}
          disabled={disabled}
          aria-label={`Digit kode reset ${index + 1}`}
          aria-invalid={hasError}
          onFocus={(event) => event.currentTarget.select()}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          className={cn(
            "h-14 w-full min-w-0 rounded-lg border bg-white text-center font-display text-2xl font-bold text-ink transition-colors duration-state-change",
            "focus:outline-none focus:ring-2",
            hasError
              ? "border-red-500 bg-red-50/50 text-red-700 ring-2 ring-red-200 focus:border-red-500 focus:ring-red-300"
              : "border-outline-variant focus:border-brand-600 focus:ring-brand-100",
            disabled && "cursor-not-allowed opacity-60",
          )}
        />
      ))}
    </div>
  );
}
