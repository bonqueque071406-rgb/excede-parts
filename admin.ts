import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#f0f4ff",
          100: "#dce8ff",
          200: "#b9d0ff",
          400: "#6699ff",
          500: "#3366ff",
          600: "#1a4fd6",
          700: "#1240b0",
          800: "#0e3289",
          900: "#0a2266",
        },
        steel: {
          50:  "#f4f6f8",
          100: "#e6eaee",
          200: "#cdd5dd",
          300: "#aab7c4",
          400: "#8598a8",
          500: "#677d8e",
          600: "#546475",
          700: "#425060",
          800: "#303c4a",
          900: "#1e2835",
          950: "#111920",
        },
        amber: {
          400: "#fbbf24",
          500: "#f59e0b",
        },
        success: "#16a34a",
        danger:  "#dc2626",
        warning: "#d97706",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)",
        "card-hover": "0 4px 12px 0 rgb(0 0 0 / 0.12), 0 2px 4px -2px rgb(0 0 0 / 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
