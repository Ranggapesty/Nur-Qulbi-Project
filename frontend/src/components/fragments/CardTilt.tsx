"use client";

import { useEffect } from "react";

/**
 * Subtle mouse-driven 3D tilt on .card-3d-stone / .card-3d-emerald
 * (matches the reference code.html script; honours prefers-reduced-motion).
 */
export function CardTilt() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = document.querySelectorAll<HTMLElement>(
      ".card-3d-emerald, .card-3d-stone"
    );

    function onMove(this: HTMLElement, e: MouseEvent) {
      const rect = this.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      this.style.transform =
        "perspective(900px) rotateX(" +
        (-y * 6).toFixed(2) +
        "deg) rotateY(" +
        (x * 6).toFixed(2) +
        "deg) translateY(-4px)";
    }

    function onLeave(this: HTMLElement) {
      this.style.transform = "";
    }

    cards.forEach((card) => {
      card.addEventListener("mousemove", onMove as EventListener);
      card.addEventListener("mouseleave", onLeave as EventListener);
    });

    return () => {
      cards.forEach((card) => {
        card.removeEventListener("mousemove", onMove as EventListener);
        card.removeEventListener("mouseleave", onLeave as EventListener);
      });
    };
  }, []);

  return null;
}
