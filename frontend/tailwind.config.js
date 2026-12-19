/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          500: '#44527f',
          600: '#2f3d6b',
          700: '#1f2b52',
          800: '#16203f',
          900: '#0e1630',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15,23,48,0.04), 0 1px 3px rgba(15,23,48,0.06)',
        pop: '0 12px 32px -8px rgba(15,23,48,0.18)',
      },
    },
  },
  plugins: [],
};
