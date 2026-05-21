import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#161413",
          soft: "#3d3936",
          muted: "#6b6560",
        },
        paper: "#fbfaf8",
        gold: {
          DEFAULT: "#b08a4f",
          soft: "#c9a978",
          dark: "#8c6c3a",
        },
        line: "#e7e2da",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      maxWidth: {
        shell: "1240px",
      },
    },
  },
  plugins: [],
};

export default config;
