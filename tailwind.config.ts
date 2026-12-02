import type { Config } from "tailwindcss";

export default {
  darkMode: ["class", '[data-theme="carbon"]'],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "24px",
      screens: {
        "2xl": "1120px",
      },
    },
    extend: {
      fontFamily: {
        display: ["var(--font-display)"],
        editorial: ["var(--font-editorial)"],
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
        typing: ["var(--typing-font)"],
      },
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        faint: "var(--faint)",
        line: "var(--line)",
        "line-strong": "var(--line-strong)",
        accent: "var(--accent)",
        pass: "var(--pass)",
        fail: "var(--fail)",
        "btn-bg": "var(--btn-bg)",
        "btn-ink": "var(--btn-ink)",
        overlay: "var(--overlay)",
        /* Legacy shadcn compatibility mapped strictly to camelCase tokens */
        border: "var(--line)",
        input: "var(--line-strong)",
        ring: "var(--accent)",
        background: "var(--bg)",
        foreground: "var(--ink)",
        primary: {
          DEFAULT: "var(--btn-bg)",
          foreground: "var(--btn-ink)",
        },
        secondary: {
          DEFAULT: "var(--surface)",
          foreground: "var(--ink)",
        },
        destructive: {
          DEFAULT: "var(--fail)",
          foreground: "var(--bg)",
        },
        popover: {
          DEFAULT: "var(--surface)",
          foreground: "var(--ink)",
        },
        card: {
          DEFAULT: "var(--surface)",
          foreground: "var(--ink)",
        },
      },
      borderRadius: {
        lg: "var(--radius-md)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)",
        DEFAULT: "var(--radius-sm)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
