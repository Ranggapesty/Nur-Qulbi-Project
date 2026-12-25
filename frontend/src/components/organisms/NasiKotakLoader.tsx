"use client";

import {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import styles from "./NasiKotakLoader.module.css";

type Skin = "emerald" | "kraft";

const INITIAL_TILT = 43;
const KEY_STEPS: Record<string, readonly [number, number]> = {
  ArrowLeft: [0, 15],
  ArrowRight: [0, -15],
  ArrowUp: [10, 0],
  ArrowDown: [-10, 0],
};

export function NasiKotakLoader({ className }: { className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const [skin, setSkin] = useState<Skin>("emerald");
  const stillRef = useRef(false);
  const motionRef = useRef({
    tilt: INITIAL_TILT,
    yaw: 0,
    targetTilt: INITIAL_TILT,
    targetYaw: 0,
    raf: 0,
    last: null as [number, number] | null,
  });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      stillRef.current = media.matches;
    };
    sync();
    media.addEventListener("change", sync);

    return () => {
      media.removeEventListener("change", sync);
      const frame = motionRef.current.raf;
      if (frame) cancelAnimationFrame(frame);
      motionRef.current.raf = 0;
    };
  }, []);

  function draw() {
    const motion = motionRef.current;
    const k = stillRef.current ? 1 : 0.18;
    motion.tilt += (motion.targetTilt - motion.tilt) * k;
    motion.yaw += (motion.targetYaw - motion.yaw) * k;

    const done =
      Math.abs(motion.targetTilt - motion.tilt) +
        Math.abs(motion.targetYaw - motion.yaw) <
      0.05;
    if (done) {
      motion.tilt = motion.targetTilt;
      motion.yaw = motion.targetYaw;
    }

    if (sceneRef.current) {
      sceneRef.current.style.transform = `rotateX(${motion.tilt.toFixed(
        2
      )}deg) rotateZ(${motion.yaw.toFixed(2)}deg)`;
    }
    stageRef.current?.classList.toggle(
      styles.turned,
      Math.abs(motion.tilt - INITIAL_TILT) > 6 || Math.abs(motion.yaw % 360) > 8
    );

    motion.raf = done ? 0 : requestAnimationFrame(draw);
  }

  function go(tilt: number, yaw: number) {
    const motion = motionRef.current;
    motion.targetTilt = Math.max(0, Math.min(165, tilt));
    motion.targetYaw = yaw;
    if (!motion.raf) motion.raf = requestAnimationFrame(draw);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.stopPropagation();
    if ((event.target as Element).closest("button")) return;
    motionRef.current.last = [event.clientX, event.clientY];
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    event.stopPropagation();
    const motion = motionRef.current;
    if (!motion.last) return;

    const x = event.clientX - motion.last[0];
    const y = event.clientY - motion.last[1];
    if (Math.abs(x) + Math.abs(y) < 1) return;

    motion.last = [event.clientX, event.clientY];
    go(motion.targetTilt - y * 0.45, motion.targetYaw - x * 0.6);
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    event.stopPropagation();
    motionRef.current.last = null;
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const step = KEY_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const motion = motionRef.current;
    go(motion.targetTilt + step[0], motion.targetYaw + step[1]);
  }

  return (
    <div className={cn(styles.showcase, className)}>
      <div className={styles.loader} data-skin={skin}>
        <div
          ref={stageRef}
          className={styles.stage}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onLostPointerCapture={() => {
            motionRef.current.last = null;
          }}
        >
          <div className={styles.shadow} aria-hidden="true" />
          <div
            ref={sceneRef}
            className={styles.scene}
            tabIndex={0}
            role="application"
            aria-label="Kotak nasi 3D, putar dengan drag atau tombol panah"
            onKeyDown={handleKeyDown}
          >
            <div className={styles.bottom} aria-hidden="true">
              <div className={styles.mark}>
                Nur’Qulbi
                <br />
                Catering
              </div>
            </div>
            <div className={cn(styles.wall, styles.left)}>
              <div className={styles.skin} />
            </div>
            <div className={cn(styles.wall, styles.right)}>
              <div className={styles.skin} />
            </div>
            <div className={cn(styles.wall, styles.front)}>
              <div className={styles.skin} />
              <div className={styles.seal}>Nur’Qulbi Catering</div>
            </div>
            <div className={cn(styles.wall, styles.flap, styles.flapL)} />
            <div className={cn(styles.wall, styles.flap, styles.flapR)} />
            <div className={cn(styles.wall, styles.back)}>
              <div className={styles.skin} />
              <div className={styles.backtag}>Sejak 1994 · Semarang</div>
              <i className={styles.slot} style={{ left: "18%" }} />
              <i className={styles.slot} style={{ right: "18%" }} />
            </div>
            <div className={styles.top} />
            <div className={cn(styles.pop, styles.rice)} />
            <div className={cn(styles.pop, styles.ayam)} />
            <div className={styles.lid} aria-hidden="true">
              <div className={cn(styles.face, styles.outer)}>
                <div className={styles.band} />
                <div className={styles.brandLogo}>
                  <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                    <circle
                      cx="50"
                      cy="50"
                      r="46"
                      style={{
                        fill: "var(--nk-brand-dark)",
                        stroke: "var(--nk-gold)",
                      }}
                      strokeWidth="5"
                    />
                    <text
                      x="50"
                      y="63"
                      textAnchor="middle"
                      fontFamily="Georgia, serif"
                      fontSize="38"
                      fontWeight="700"
                      style={{ fill: "var(--nk-surface)" }}
                    >
                      NQ
                    </text>
                    <path
                      d="M62 21q12-12 22-6q-9 14-22 6z"
                      style={{ fill: "var(--nk-gold)" }}
                    />
                  </svg>
                </div>
                <div className={styles.name}>
                  Nur’Qulbi
                  <small>CATERING · SEJAK 1994</small>
                </div>
              </div>
              <div className={cn(styles.face, styles.inner)}>
                <div className={styles.sticker}>
                  Selamat Menikmati
                  <small>Nur’Qulbi Catering · Semarang</small>
                </div>
              </div>
              <div className={cn(styles.wall, styles.lip)} />
              <div className={cn(styles.wall, styles.ear, styles.earL)} />
              <div className={cn(styles.wall, styles.ear, styles.earR)} />
            </div>
          </div>
          <div className={styles.steam} aria-hidden="true">
            <svg viewBox="0 0 70 80" aria-hidden="true" focusable="false">
              <path className={styles.puff} d="M18 70C6 56 30 48 18 32" />
              <path className={styles.puff} d="M36 62C50 48 24 38 36 18" />
              <path className={styles.puff} d="M54 72C42 60 64 50 53 36" />
            </svg>
          </div>
        </div>
        <p className={styles.label}>Menyiapkan hidangan...</p>
        <div className={styles.bar} aria-hidden="true">
          <i />
        </div>
      </div>

      <div className={styles.skins} role="group" aria-label="Pilihan kemasan">
        <button
          type="button"
          aria-pressed={skin === "emerald"}
          onClick={() => setSkin("emerald")}
        >
          Kemasan Emerald
        </button>
        <button
          type="button"
          aria-pressed={skin === "kraft"}
          onClick={() => setSkin("kraft")}
        >
          Kemasan Kraft
        </button>
      </div>
    </div>
  );
}
