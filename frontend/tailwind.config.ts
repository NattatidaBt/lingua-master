import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--bg-rgb) / <alpha-value>)",
        surface: "rgb(var(--surface-rgb) / <alpha-value>)",
        "surface-2": "rgb(var(--surface-2-rgb) / <alpha-value>)",
        ink: "rgb(var(--text-rgb) / <alpha-value>)",
        muted: "rgb(var(--text-muted-rgb) / <alpha-value>)",
        line: "rgb(var(--border-rgb) / <alpha-value>)",
        accent: "rgb(var(--primary-rgb) / <alpha-value>)",
        "accent-soft": "rgb(var(--primary-soft-rgb) / <alpha-value>)",
        "accent-btn": "rgb(var(--btn-primary-bg-rgb) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-thai)", "var(--font-jakarta)", "system-ui", "sans-serif"],
        serif: ["var(--font-fraunces)", "var(--font-thai)", "Georgia", "serif"],
        zh: ["var(--font-zh-serif)", "var(--font-zh-sans)", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
