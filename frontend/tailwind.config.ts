import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#070708",
        surface: "#0f1113",
        "surface-elevated": "#121317",
        accent: "#ff4000",
        "accent-muted": "#cc3300",
        "secondary-accent": "#18b4a3",
        "text-primary": "#e6e6e6",
        "text-secondary": "#9aa0a6",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
      transitionDuration: {
        DEFAULT: "200ms",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
