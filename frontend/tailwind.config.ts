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
      },
      borderRadius: {
        sm: "8px",
        DEFAULT: "12px",
        md: "16px",
        lg: "20px",
        xl: "24px",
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
        display: ["var(--font-display)", "sans-serif"],
        headline: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        title: ["var(--font-body)", "sans-serif"],
        label: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-lg": ["48px", { lineHeight: "54px", letterSpacing: "-0.75px", fontWeight: "800" }],
        "display-lg-mobile": [
          "32px",
          { lineHeight: "38px", letterSpacing: "-0.5px", fontWeight: "800" },
        ],
        "headline-lg": ["28px", { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "700" }],
        "headline-md": ["20px", { lineHeight: "26px", letterSpacing: "-0.15px", fontWeight: "700" }],
        "title-md": ["16px", { lineHeight: "22px", fontWeight: "600" }],
        "body-md": ["14px", { lineHeight: "21px", fontWeight: "400" }],
        "body-sm": ["12px", { lineHeight: "18px", letterSpacing: "0.1px", fontWeight: "400" }],
        "label-lg": ["13px", { lineHeight: "18px", letterSpacing: "1.2px", fontWeight: "700" }],
        "label-sm": ["11px", { lineHeight: "14px", letterSpacing: "1.4px", fontWeight: "600" }],
        "mono-sm": ["12px", { lineHeight: "16px", fontWeight: "600" }],
      },
      boxShadow: {
        "card-emerald":
          "0 32px 64px -16px rgba(0, 112, 74, 0.45), 0 14px 28px -10px rgba(0, 56, 35, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.32)",
        "card-stone":
          "0 20px 40px -14px rgba(24, 29, 25, 0.12), 0 6px 14px -4px rgba(24, 29, 25, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
        dish: "0 24px 38px -10px rgba(0, 35, 22, 0.38), 0 10px 18px -6px rgba(0, 0, 0, 0.18)",
        "ambient-emerald": "0 24px 48px -12px rgba(0, 112, 74, 0.25)",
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
      },
      animation: {
        "float-slow": "float-slow 4.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
