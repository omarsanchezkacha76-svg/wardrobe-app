/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./global.css",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // brand remapped to monochrome — eliminates all purple/fuchsia
        brand: {
          50:  "#F4F4F2",
          100: "#E5E5E5",
          200: "#CCCCCC",
          300: "#999999",
          400: "#666666",
          500: "#0D0D0D",
          600: "#000000",
          700: "#000000",
          800: "#000000",
          900: "#000000",
        },
        surface: {
          DEFAULT:   "#FFFFFF",
          secondary: "#F4F4F2",
          tertiary:  "#E5E5E5",
        },
      },
      fontFamily: {
        sans:     ["Inter_400Regular", "System"],
        medium:   ["Inter_500Medium", "System"],
        semibold: ["Inter_600SemiBold", "System"],
        bold:     ["Inter_700Bold", "System"],
      },
    },
  },
  plugins: [],
};
