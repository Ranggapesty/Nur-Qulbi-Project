import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // RasaHijau design system — emerald primary
        brand: {
          50: "#E6F4EE",
          100: "#CCE9DD",
          200: "#99D3BB",
          300: "#66BD99",
          400: "#33A777",
          500: "#009155",
          600: "#00704A",
          700: "#005537",
          800: "#003D28",
          900: "#002519",
          950: "#00140D",
        },
        mint: "#E6F4EE",
        warmstone: "#F2F0EC",
        gold: "#C99A2E",
        emeraldpattern: "#005E3E",
        ink: {
          DEFAULT: "#181D19",
          variant: "#49544C",
        },
        outline: {
          DEFAULT: "#6F7A72",
          variant: "#D4DCD6",
        },
        surface: {
          low: "#F2F0EC",
          DEFAULT: "#FFFFFF",
          high: "#E5E9E4",
        },
        canvas: "#FAFAF8",
        hairline: "#E6E9E3",
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        md: "16px",
        lg: "20px",
        xl: "24px",
        "2xl": "28px",
        "3xl": "32px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        section: "48px",
        "page-margin": "24px",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        headline: ["var(--font-display)", "Georgia", "serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        title: ["var(--font-body)", "system-ui", "sans-serif"],
        label: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-lg": [
          "clamp(2.5rem, 1.75rem + 3.2vw, 3.5rem)",
          { lineHeight: "1.04", letterSpacing: "-0.035em", fontWeight: "700" },
        ],
        "display-md": [
          "clamp(1.875rem, 1.45rem + 2.15vw, 2.75rem)",
          { lineHeight: "1.08", letterSpacing: "-0.03em", fontWeight: "700" },
        ],
        "display-lg-mobile": [
          "clamp(2rem, 1.6rem + 2.2vw, 2.5rem)",
          { lineHeight: "1.08", letterSpacing: "-0.025em", fontWeight: "700" },
        ],
        "headline-lg": [
          "clamp(1.75rem, 1.4rem + 1.75vw, 2.625rem)",
          { lineHeight: "1.12", letterSpacing: "-0.02em", fontWeight: "700" },
        ],
        "headline-md": [
          "clamp(1.25rem, 1.12rem + 0.65vw, 1.5rem)",
          { lineHeight: "1.28", letterSpacing: "-0.01em", fontWeight: "700" },
        ],
        "title-md": [
          "clamp(1rem, 0.95rem + 0.25vw, 1.125rem)",
          { lineHeight: "1.4", fontWeight: "600" },
        ],
        "title-sm": ["clamp(0.875rem, 0.85rem + 0.12vw, 0.9375rem)", { lineHeight: "1.45", fontWeight: "600" }],
        "body-md": [
          "clamp(0.9375rem, 0.9rem + 0.18vw, 1rem)",
          { lineHeight: "1.7", fontWeight: "400" },
        ],
        "body-sm": [
          "clamp(0.8125rem, 0.79rem + 0.12vw, 0.875rem)",
          { lineHeight: "1.6", letterSpacing: "0.005em", fontWeight: "400" },
        ],
        "label-lg": [
          "clamp(0.75rem, 0.72rem + 0.15vw, 0.8125rem)",
          { lineHeight: "1.4", letterSpacing: "0.1em", fontWeight: "700" },
        ],
        "label-sm": [
          "clamp(0.6875rem, 0.67rem + 0.09vw, 0.75rem)",
          { lineHeight: "1.4", letterSpacing: "0.12em", fontWeight: "600" },
        ],
        "mono-sm": [
          "clamp(0.75rem, 0.73rem + 0.08vw, 0.8125rem)",
          { lineHeight: "1.5", fontWeight: "600" },
        ],
      },
      boxShadow: {
        "card-emerald":
          "0 32px 64px -16px rgba(0, 112, 74, 0.45), 0 14px 28px -10px rgba(0, 56, 35, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.32)",
        "card-stone":
          "0 20px 40px -14px rgba(24, 29, 25, 0.12), 0 6px 14px -4px rgba(24, 29, 25, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
        dish: "0 24px 38px -10px rgba(0, 35, 22, 0.38), 0 10px 18px -6px rgba(0, 0, 0, 0.18)",
        "ambient-emerald": "0 24px 48px -12px rgba(0, 112, 74, 0.25)",
        soft: "0 1px 2px rgba(24, 29, 25, 0.04), 0 8px 24px -12px rgba(24, 29, 25, 0.12)",
        "soft-lg": "0 2px 4px rgba(24, 29, 25, 0.04), 0 18px 44px -18px rgba(24, 29, 25, 0.22)",
        lift: "0 20px 40px -20px rgba(0, 112, 74, 0.35), 0 6px 16px -8px rgba(24, 29, 25, 0.12)",
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "260ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
      keyframes: {
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "reveal-up": {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "reveal-scale": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "slide-down": {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "toast-in": {
          "0%": { opacity: "0", transform: "translateY(12px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        pop: {
          "0%": { transform: "scale(0.92)" },
          "60%": { transform: "scale(1.03)" },
          "100%": { transform: "scale(1)" },
        },
        aurora: {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "33%": { transform: "translate3d(18px, -14px, 0) scale(1.08)" },
          "66%": { transform: "translate3d(-14px, 12px, 0) scale(0.96)" },
        },
        "float-soft": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-4px)" },
        },
        "shine-sweep": {
          "0%": { transform: "translateX(-130%) skewX(-18deg)" },
          "100%": { transform: "translateX(230%) skewX(-18deg)" },
        },
        "gradient-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "page-enter": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "tab-in": {
          "0%": { opacity: "0", transform: "translateY(10px) scale(0.99)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "wiggle": {
          "0%, 100%": { transform: "rotate(0deg)" },
          "25%": { transform: "rotate(-8deg)" },
          "75%": { transform: "rotate(8deg)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "0.9", transform: "scale(1.06)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "15%, 45%, 75%": { transform: "translateX(-7px)" },
          "30%, 60%, 90%": { transform: "translateX(7px)" },
        },
      },
      animation: {
        "float-slow": "float-slow 4.5s ease-in-out infinite",
        "float-soft": "float-soft 5s ease-in-out infinite",
        "fade-in": "fade-in 400ms ease-out both",
        "reveal-up": "reveal-up 520ms cubic-bezier(0.2, 0, 0, 1) both",
        "reveal-scale": "reveal-scale 460ms cubic-bezier(0.2, 0, 0, 1) both",
        "slide-down": "slide-down 220ms ease-out both",
        "toast-in": "toast-in 320ms cubic-bezier(0.2, 0, 0, 1) both",
        shimmer: "shimmer 1.6s linear infinite",
        pop: "pop 260ms ease-out both",
        aurora: "aurora 18s ease-in-out infinite",
        "shine-sweep": "shine-sweep 1.1s ease-out",
        "gradient-pan": "gradient-pan 8s ease-in-out infinite",
        "page-enter": "page-enter 520ms cubic-bezier(0.2, 0, 0, 1) backwards",
        "tab-in": "tab-in 420ms cubic-bezier(0.2, 0, 0, 1) backwards",
        "spin-slow": "spin-slow 28s linear infinite",
        wiggle: "wiggle 900ms ease-in-out",
        "pulse-glow": "pulse-glow 4s ease-in-out infinite",
        shake: "shake 420ms ease-in-out",
      },
    },
  },
  plugins: [],
};

export default config;
