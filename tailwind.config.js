/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // No es estrictamente necesario porque usamos variables CSS, pero lo dejamos por si acaso
        primary: '#002045',
        secondary: '#4b41e1',
      },
    },
  },
  plugins: [],
}