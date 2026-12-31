/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnightNavy: "#101827",
        foxOrange: "#F97316",
        warmWhite: "#FAFAF9",
        slateGrey: "#64748B",
        softBackground: "#F1F5F9",
        success: "#16A34A",
        error: "#DC2626",
      },
      fontFamily: {
        manrope: ["Manrope Variable", "sans-serif"],
        inter: ["Inter Variable", "sans-serif"],
      },
    },
  },
  plugins: [],
}
