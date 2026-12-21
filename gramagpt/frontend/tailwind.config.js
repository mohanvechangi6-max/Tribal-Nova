/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#062B45",
          forest: "#087A46",
          emerald: "#10B981",
          sky: "#38BDF8",
          aqua: "#22D3EE",
          mint: "#E7FFF2",
          gold: "#FACC15",
        },
        forest: {
          50: "#f2f8f3",
          100: "#deeee1",
          200: "#bfe0c6",
          300: "#8ec99b",
          400: "#52a969",
          500: "#22c55e",
          600: "#166534",
          700: "#14532d",
          800: "#103d27",
          900: "#0b2f1f",
        },
        cream: {
          DEFAULT: "#f8f5e9",
          50: "#fcfbf6",
          100: "#f4efdf",
        },
        // Notification Center palette.
        alert: {
          bg: "#F5F8F2",
          primary: "#245C43",
          unread: "#E8F3EA",
          emergency: "#D94848",
          warning: "#E9A23B",
        },
        earth: {
          50: "#f7f2e9",
          100: "#eadcc6",
          500: "#9a7b4f",
          700: "#705737",
        },
      },
      fontFamily: {
        telugu: ["Noto Sans Telugu", "Noto Sans", "system-ui", "sans-serif"],
        sans: ["Inter", "Noto Sans Telugu", "Noto Sans", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 30px rgba(16, 61, 39, 0.09)",
        card: "0 4px 18px rgba(16, 61, 39, 0.07)",
      },
    },
  },
  plugins: [],
};

