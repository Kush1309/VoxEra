/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'vox-dark': '#0f172a',
        'vox-card': '#1e293b',
        'vox-accent': '#38bdf8', // Light blue
        'vox-danger': '#ef4444',
        'vox-success': '#22c55e',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
