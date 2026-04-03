/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/renderer/index.html',
    './src/renderer/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        gold: '#FFD700',
        'station-amber': '#FFBF00',
      },
      backdropBlur: {
        '25': '25px',
      },
    },
  },
  plugins: [],
}
