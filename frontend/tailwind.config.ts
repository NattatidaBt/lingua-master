import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--bg)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        ink: "var(--text)",
        muted: "var(--text-muted)",
        line: "var(--border)",
        accent: "var(--primary)",
        "accent-soft": "var(--primary-soft)",
        "accent-btn": "var(--btn-primary-bg)",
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
