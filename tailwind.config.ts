import type { Config } from "tailwindcss";
import { config as site } from "./config";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./config.ts",
  ],
  theme: {
    extend: {
      colors: {
        // Pulled from config.ts so a rebrand only touches one file.
        navy: site.colors.navy,
        orange: site.colors.orange,
        "brand-gray": site.colors.gray,
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
