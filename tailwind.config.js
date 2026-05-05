/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Government Green palette (matched to logo)
        'gov-dark':    '#064e3b',   // deep emerald
        'gov-primary': '#065f46',   // main green
        'gov-mid':     '#047857',   // medium green
        'gov-light':   '#d1fae5',   // light mint
        'gov-accent':  '#10b981',   // accent emerald
        'gov-blue':    '#065f46',   // alias kept for backward compat
      },
      fontFamily: {
        sans: ['Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
      },
    },
  },
  plugins: [],
}
