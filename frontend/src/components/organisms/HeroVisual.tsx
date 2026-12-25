"use client";

import { CSSProperties, PointerEvent, useEffect, useRef } from "react";
import { NasiKotakLoader } from "@/components/organisms/NasiKotakLoader";

export function HeroVisual() {
  const stageRef = useRef<HTMLDivElement>(null);
  const enabledRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const frameRef = useRef(0);

  useEffect(() => {
    enabledRef.current = !window.matchMedia(
      "(prefers-reduced-motion: reduce), (hover: none)"
    ).matches;

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  function apply() {
    frameRef.current = 0;
    const node = stageRef.current;
    if (!node) return;
    const { x, y } = pointerRef.current;
    node.style.setProperty("--hero-rx", `${(-y * 7).toFixed(2)}deg`);
    node.style.setProperty("--hero-ry", `${(x * 9).toFixed(2)}deg`);
    node.style.setProperty("--hero-tx", `${(x * 12).toFixed(2)}px`);
    node.style.setProperty("--hero-ty", `${(y * 10).toFixed(2)}px`);
  }

  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (!enabledRef.current || event.pointerType !== "mouse") return;
    const node = stageRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    pointerRef.current = {
      x: (event.clientX - rect.left) / rect.width - 0.5,
      y: (event.clientY - rect.top) / rect.height - 0.5,
    };
    if (!frameRef.current) frameRef.current = requestAnimationFrame(apply);
  }

  function handleLeave() {
    const node = stageRef.current;
    if (!node) return;
    pointerRef.current = { x: 0, y: 0 };
    if (!frameRef.current) frameRef.current = requestAnimationFrame(apply);
  }

  return (
    <div
      ref={stageRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="relative [perspective:1200px]"
      style={
        {
          "--hero-rx": "0deg",
          "--hero-ry": "0deg",
          "--hero-tx": "0px",
          "--hero-ty": "0px",
        } as CSSProperties
      }
    >
      <div
        aria-hidden
        className="aurora-blob absolute inset-[8%] rounded-[42%] bg-brand-200/60 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute inset-[1%] rounded-full border border-dashed border-brand-300/45 animate-spin-slow"
      >
        <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_0_5px_rgba(201,154,46,.16)]" />
        <span className="absolute bottom-[12%] right-[8%] h-1.5 w-1.5 rounded-full bg-brand-400 shadow-[0_0_0_5px_rgba(51,167,119,.16)]" />
      </div>

      <div
        className="relative overflow-hidden rounded-[2.25rem] border border-white/90 bg-white/70 p-3 shadow-soft-lg backdrop-blur-sm transition-transform duration-300 ease-out will-change-transform sm:p-4"
        style={{
          transform:
            "rotateX(var(--hero-rx)) rotateY(var(--hero-ry)) translate3d(var(--hero-tx), var(--hero-ty), 0)",
        }}
      >
        <div className="relative flex items-center justify-center overflow-hidden rounded-[1.9rem] bg-[radial-gradient(ellipse_at_55%_45%,rgba(255,255,255,.98),rgba(226,241,231,.72)_58%,rgba(205,228,213,.65))] px-2 pb-4 pt-2 min-[420px]:pb-12 sm:px-3">
          <div
            aria-hidden
            className="absolute inset-7 rounded-full border border-brand-200/60"
          />
          <div
            aria-hidden
            className="absolute inset-14 rounded-full border border-white/80"
          />
          <div
            aria-hidden
            className="absolute left-[13%] top-[15%] h-2.5 w-2.5 animate-pulse-glow rounded-full bg-gold shadow-[0_0_0_7px_rgba(201,154,46,.12)]"
          />
          <div
            aria-hidden
            className="absolute right-[14%] top-[26%] h-2 w-2 rounded-full bg-brand-400 shadow-[0_0_0_6px_rgba(51,167,119,.13)]"
          />
          <div
            aria-hidden
            className="absolute bottom-[13%] right-[22%] h-1.5 w-1.5 rounded-full bg-[#D98A54] shadow-[0_0_0_6px_rgba(217,138,84,.13)]"
          />

          <div
            className="relative z-10 w-full transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform: "translate3d(var(--hero-tx), var(--hero-ty), 0)",
            }}
          >
            <NasiKotakLoader />
          </div>

          <span className="shine-layer" aria-hidden />
        </div>
      </div>
    </div>
  );
}
