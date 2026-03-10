/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          purple: '#1205AD', // Blue accent
          orange: '#FB790B', // Gold/Orange primary
          slate: '#7E2B03',  // Brown (used for borders/accents)
          deep: '#0D0C0E',   // Dark background
          light: '#FFFFFF',
        },
        landing: {
          bg: '#0D0C0E',
          orange: '#FB790B',
          brown: '#7E2B03',
          accent: '#1205AD',
        }
      }
    },
  },
  plugins: [],
}
