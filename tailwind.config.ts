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
        mustard: {
          DEFAULT: "#F4C928",
          rich: "#EAB817",
          bright: "#FFD43B",
          soft: "#FCE68A",
        },
        cream: {
          DEFAULT: "#FFF9E6",
          warm: "#FFF4CC",
          border: "#E6CF7D",
        },
        ebony: {
          DEFAULT: "#171717",
          soft: "#222222",
          charcoal: "#292929",
          muted: "#595959",
        },
      },
      fontFamily: {
        editorial: ["var(--font-editorial)", "Georgia", "serif"],
        script: ["var(--font-script)", "Georgia", "cursive"],
        heading: ["var(--font-heading)", "system-ui", "-apple-system", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        boutique: "0 12px 32px -12px rgba(23, 23, 23, 0.08)",
        "boutique-hover": "0 22px 48px -14px rgba(23, 23, 23, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
