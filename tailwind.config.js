/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        today: {
          bg: "#F5F5F7",
          card: "#FFFFFF",
          border: "#E5E5EA",
          text: "#1D1D1F",
          secondary: "#86868B",
          accent: "#007AFF",
          danger: "#FF3B30",
          warning: "#FF9500",
          success: "#34C759",
          muted: "#F2F2F7",
        },
      },
    },
  },
  plugins: [],
};
