"use client";

import { ReactNode } from "react";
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
  backdropClassName = "bg-black/40",
  shadowClassName = "shadow-2xl",
  paddingClassName = "p-6",
  scrollable = true,
  bodyClassName,
}: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className={`absolute inset-0 ${backdropClassName}`} onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          "relative max-h-[90vh] w-full rounded-xl bg-white",
          paddingClassName,
          maxWidthClass,
          shadowClassName,
          scrollable ? "overflow-y-auto" : "flex flex-col overflow-hidden"
        )}
      >
        <div
          className={cn(
            "mb-4 flex items-start justify-between gap-4",
            !scrollable && "shrink-0"
          )}
        >
          <Text variant="h4">{title}</Text>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-300"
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
    </div>
  );
}
