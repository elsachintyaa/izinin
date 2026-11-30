import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pink: { DEFAULT: "#F7B8C8", pale: "#FFF0F4", deep: "#F27A9B" },
        blue: { DEFAULT: "#8FC8F3", pale: "#EEF7FF", deep: "#5BA8E0" },
        ink: { DEFAULT: "#243746", soft: "#7B8995" },
        line: "#E8EDF2",
      },
      fontFamily: { sans: ["Poppins", "system-ui", "sans-serif"] },
      boxShadow: { soft: "0 6px 20px rgba(143,200,243,0.18)", card: "0 4px 14px rgba(36,55,70,0.06)" },
      borderRadius: { xl2: "20px" },
    },
  },
  plugins: [],
};
export default config;
