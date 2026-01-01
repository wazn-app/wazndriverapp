/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#006233', // Morocco Green
        secondary: '#C1272D', // Morocco Red
        warning: '#F59E0B',
        danger: '#EF4444',
        success: '#10B981',
        surface: {
          light: '#FFFFFF',
          dark: '#111827', // OLED Optimized
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Latin
        ar: ['Cairo', 'sans-serif'],   // Arabic
      }
    },
  },
  plugins: [],
}
