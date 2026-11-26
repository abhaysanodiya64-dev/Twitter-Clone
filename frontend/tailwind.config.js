/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1d9bf0',
          hover: '#1a8cd8',
          soft: 'rgba(29, 155, 240, 0.12)',
        },
        surface: {
          bg: 'var(--bg-primary)',
          card: 'var(--bg-secondary)',
          hover: 'var(--bg-hover)',
          border: 'var(--border-color)',
          text: 'var(--text-primary)',
          muted: 'var(--text-muted)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
