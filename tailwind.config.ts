import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#fef3e2",
          100: "#fde4b9",
          200: "#fcd48c",
          300: "#fbc35f",
          400: "#fab63d",
          500: "#f9a825",
          600: "#f59b20",
          700: "#ef8a19",
          800: "#e97a13",
          900: "#df5f0a",
        },
        buddy: {
          dark: "#1a1a2e",
          mid: "#16213e",
          light: "#0f3460",
          accent: "#f9a825",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
