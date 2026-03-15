/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Sora", "ui-sans-serif", "system-ui"],
        body: ["Space Grotesk", "ui-sans-serif", "system-ui"],
      },
      colors: {
        ink: "#0b1020",
        sand: "#f6f1e7",
        tide: "#0d3b66",
        coral: "#f95738",
        mint: "#6fffe9",
      },
      boxShadow: {
        card: "0 18px 40px rgba(11, 16, 32, 0.12)",
      },
    },
  },
  plugins: [],
};
