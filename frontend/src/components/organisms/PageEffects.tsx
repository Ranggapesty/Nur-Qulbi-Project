"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { cn } from "@/lib/utils";

export function PageEffects() {
  const progressRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;
    let lastShowTop = false;

    function update() {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }

      const nextShowTop = y > 640;
      if (nextShowTop !== lastShowTop) {
        lastShowTop = nextShowTop;
        setShowTop(nextShowTop);
      }
    }

    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches) {
      return;
    }

    let frame = 0;
    let target: HTMLElement | null = null;
    let px = 0;
    let py = 0;

    function apply() {
      frame = 0;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--spot-x", `${px - rect.left}px`);
      target.style.setProperty("--spot-y", `${py - rect.top}px`);
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const next = (event.target as Element | null)?.closest<HTMLElement>(
        "[data-spotlight]"
      );
      target = next ?? null;
      if (!target) return;
      px = event.clientX;
      py = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden
        ref={progressRef}
        className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px] origin-left bg-gradient-to-r from-brand-400 via-brand-600 to-gold will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
      <button
        type="button"
        aria-label="Kembali ke atas"
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "auto"
              : "smooth",
          })
        }
        className={cn(
          "group focus-ring fixed bottom-5 left-5 z-40 grid h-11 w-11 place-items-center rounded-full border border-hairline bg-white/95 text-brand-700 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:bg-white hover:shadow-lift",
          showTop
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        )}
      >
        <Icon
          name="chevron-up"
          size={18}
          className="transition-transform duration-300 group-hover:-translate-y-0.5"
        />
      </button>
    </>
  );
}
