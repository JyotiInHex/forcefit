/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        volt: '#c8f94a', // lime accent from the reference dashboards
        ink: '#0f120e',
        paper: '#f4f4f1',
      },
      borderRadius: { '4xl': '2rem' },
    },
  },
  plugins: [],
}
