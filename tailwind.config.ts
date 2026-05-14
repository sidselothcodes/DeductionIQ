import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        page: "#ffffff",
        panel: "#f9fafb",
        border: "#e5e7eb",
        olive: {
          DEFAULT: "#6b7c4b",
          dark: "#5a6a3d",
          light: "#f0f4e8",
          border: "#c5d49a",
          tint: "#f7f9f2",
        },
        ink: {
          DEFAULT: "#111827",
          soft: "#6b7280",
        },
      },
      fontFamily: {
        sans: ["var(--font-open-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
