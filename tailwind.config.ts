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
        obsidian: {
          950: "#080D18",
          900: "#111827",
          800: "#172033",
          700: "#1E293B",
        },
        accent: {
          50: "#FFF5ED",
          100: "#FFE6D4",
          400: "#FF944D",
          500: "#FF7A24",
          600: "#E8630C",
        },
        brand: {
          50: "#EEF5FF",
          100: "#D9E8FF",
          400: "#60A5FA",
          500: "#3B82F6",
          600: "#2563EB",
          700: "#1D4ED8",
        },
        emeraldAccent: {
          400: "#34D399",
          500: "#10B981",
          600: "#059669",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-plus-jakarta)", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        card: "0 20px 50px -24px rgba(0, 0, 0, 0.75)",
        accent: "0 14px 35px -14px rgba(255, 122, 36, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
