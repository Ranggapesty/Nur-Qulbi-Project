"use client";

import { useState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { FaqItem } from "@/types/database";
import { cn } from "@/lib/utils";

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="space-y-2.5">
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <div
            key={item.id}
            className={cn(
              "overflow-hidden rounded-xl border bg-white transition-all duration-300 ease-surface-enter",
              open
                ? "border-brand-200 shadow-soft"
                : "border-hairline hover:-translate-y-0.5 hover:border-brand-200/70 hover:shadow-soft"
            )}
          >
            <button
              type="button"
              onClick={() => setOpenId(open ? null : item.id)}
              aria-expanded={open}
              className="focus-ring flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
            >
              <span className="font-headline text-body-md font-semibold text-ink">
                {item.question}
              </span>
              <span
                aria-hidden
                className={cn(
                  "grid h-7 w-7 shrink-0 place-items-center rounded-full transition-all duration-300",
                  open ? "rotate-45 bg-brand-600 text-white" : "bg-brand-50 text-brand-700"
                )}
              >
                <Icon name="plus" size={15} />
              </span>
            </button>
            <div
              className={cn(
                "grid transition-all duration-300 ease-surface-enter",
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <p className="whitespace-pre-line px-4 pb-4 font-body text-body-sm leading-6 text-ink-variant">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
