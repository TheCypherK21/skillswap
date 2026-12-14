/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#172033",
        muted: "#68738a",
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          500: "#3978f6",
          600: "#2864df",
          700: "#1f50b7"
        }
      },
      boxShadow: {
        soft: "0 8px 28px rgba(22, 34, 58, 0.06)"
      }
    }
  },
  plugins: [],
};