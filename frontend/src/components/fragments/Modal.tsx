"use client";

import { ReactNode, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/atoms/Icon";
import { Text } from "@/components/atoms/Text";
import { cn } from "@/lib/utils";

export interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidthClass?: string;
  backdropClassName?: string;
  shadowClassName?: string;
  paddingClassName?: string;
  scrollable?: boolean;
  bodyClassName?: string;
}

export function Modal({
  open,
  title,
  onClose,
  children,
  maxWidthClass = "max-w-2xl",
  backdropClassName = "bg-ink/55",
  shadowClassName = "shadow-2xl",
  paddingClassName = "p-5 sm:p-6",
  scrollable = true,
  bodyClassName,
}: ModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => !element.hasAttribute("hidden"));

      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-4">
      <div
        className={cn(
          "absolute inset-0 animate-fade-in",
          backdropClassName
        )}
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "relative flex max-h-[min(90dvh,860px)] w-full flex-col overflow-hidden rounded-xl border border-white/70 bg-white shadow-2xl",
          "animate-pop",
          paddingClassName,
          maxWidthClass,
          shadowClassName,
          scrollable && "overflow-y-auto"
        )}
      >
        <div
          className={cn(
            "mb-4 flex shrink-0 items-start justify-between gap-4",
          )}
        >
          <Text variant="h4" className="pr-2">
            {title}
          </Text>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-warmstone text-ink-variant transition-all duration-200 hover:rotate-90 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-brand-300"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        {scrollable ? (
          children
        ) : (
          <div
            className={cn(
              "flex min-h-0 flex-1 flex-col overflow-hidden",
              bodyClassName
            )}
          >
            {children}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
