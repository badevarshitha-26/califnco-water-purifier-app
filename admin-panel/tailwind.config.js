/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef9ff',
          100: '#d8f1ff',
          200: '#b9e7ff',
          300: '#89d9ff',
          400: '#52c2ff',
          500: '#2aa4ff',
          600: '#0b82f5',
          700: '#0869e1',
          800: '#0d54b6',
          900: '#11488f',
        },
      },
    },
  },
  plugins: [],
};
