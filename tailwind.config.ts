import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#18202f",
        panel: "#f7f8fb",
        line: "#d8dee9",
        brand: "#2f6fed",
        success: "#1d8f5a",
        warning: "#bd7a18"
      }
    }
  },
  plugins: []
};

export default config;
