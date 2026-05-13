import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        /** Aliases shadcn-style usados en inputs/botones (focus ring). */
        border: "var(--rx-line)",
        input: "var(--rx-line)",
        ring: "var(--rx-accent)",
        muted: {
          DEFAULT: "var(--rx-surface)",
          foreground: "var(--rx-muted)",
        },
        rx: {
          canvas: "var(--rx-canvas)",
          /** Alias semántico: mismo canvas (usado en `bg-rx-bg`). */
          bg: "var(--rx-canvas)",
          surface: "var(--rx-surface)",
          elevated: "var(--rx-surface-elevated)",
          accent: "var(--rx-accent)",
          accentDim: "var(--rx-accent-dim)",
          ink: "var(--rx-ink)",
          /** Alias semántico para texto principal (`text-rx-fg`). */
          fg: "var(--rx-ink)",
          muted: "var(--rx-muted)",
          line: "var(--rx-line)",
          navy: "var(--rx-navy)",
          glow: "var(--rx-glow)",
        },
      },
      fontFamily: {
        sans: ["var(--rx-sans)"],
        serif: ["var(--rx-serif)"],
        mono: ["var(--rx-mono)"],
      },
      boxShadow: {
        "rx-soft": "0 4px 24px -8px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(94, 234, 212, 0.06)",
        "rx-glow-sm": "0 0 20px -6px rgba(34, 211, 238, 0.35)",
        "rx-inset": "inset 0 1px 0 rgba(255, 255, 255, 0.04)",
      },
      keyframes: {
        "rx-fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "rx-fade-up": "rx-fade-up 0.35s ease-out forwards",
      },
    },
  },
  plugins: [],
};
export default config;
