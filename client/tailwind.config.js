/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0a0a0b',
          900: '#101012',
          800: '#16161a',
          700: '#1f1f24',
        },
        bone: {
          50:  '#f7f4ee',
          100: '#efe9dd',
          200: '#e3dac6',
        },
        gold: {
          400: '#d4b876',
          500: '#c9a961',
          600: '#b6924a',
          700: '#8c6f36',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans:    ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.32em',
      },
      boxShadow: {
        luxe: '0 30px 60px -30px rgba(201, 169, 97, 0.35)',
      },
    },
  },
  plugins: [],
};
