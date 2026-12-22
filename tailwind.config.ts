import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      colors: {
        flowly: {
          bg: "#F8FAFC",
          card: "#FFFFFF",
          border: "#E2E8F0",
          accent: "#2563EB",
          accentHover: "#1D4ED8",
          muted: "#64748B",
        },
      },
    },
  },
  plugins: [],
};

export default config;
