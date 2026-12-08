/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ['"Newsreader"', "Georgia", "serif"],
      },
      colors: {
        // HINTON Editorial x Modern Bento palette (Midnight Indigo + Luminous Amber "Hint On" + Iris)
        paper: {
          DEFAULT: "#f5f5f8",
          dark: "#0f111a",
        },
        surface: {
          DEFAULT: "#ffffff",
          muted: "#eceef5",
          dark: "#171a26",
          "dark-muted": "#202435",
        },
        ink: {
          DEFAULT: "#141624",
          muted: "#535870",
          faint: "#868ba3",
          dark: "#f1f2f8",
          "dark-muted": "#a3a8c0",
          "dark-faint": "#6d728c",
        },
        hairline: {
          DEFAULT: "#e3e5ef",
          faint: "#edeff6",
          dark: "#272c40",
          "dark-faint": "#1f2334",
        },
        accent: {
          DEFAULT: "#3730a3",
          hover: "#312e81",
          soft: "#e8eafd",
          dark: "#818cf8",
        },
        spark: {
          DEFAULT: "#d97706",
          soft: "#fef3c7",
          dark: "#f5a623",
        },
        health: {
          DEFAULT: "#059669",
          dark: "#34d399",
        },
        danger: {
          DEFAULT: "#dc2626",
          dark: "#f87171",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(20, 22, 36, 0.04), 0 8px 24px -12px rgba(20, 22, 36, 0.09)",
        "card-dark": "0 1px 2px rgba(0, 0, 0, 0.35), 0 10px 28px -14px rgba(0, 0, 0, 0.55)",
        float: "0 14px 36px -10px rgba(17, 24, 49, 0.28)",
      },
    },
  },
  plugins: [],
};
