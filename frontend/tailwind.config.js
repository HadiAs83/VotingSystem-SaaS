/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#1B2A4A',
          light: '#2A3F68',
          dark: '#101B33',
        },
        paper: {
          DEFAULT: '#F7F3E9',
          dark: '#EDE6D6',
        },
        seal: {
          DEFAULT: '#9C2B2B',
          dark: '#7A2020',
          light: '#C24545',
        },
        foil: {
          DEFAULT: '#B8912F',
          light: '#D4B65A',
        },
        charcoal: '#22201B',
      },
      fontFamily: {
        display: ['"Noto Naskh Arabic"', 'serif'],
        body: ['Vazirmatn', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      backgroundImage: {
        'paper-texture':
          "radial-gradient(circle at 1px 1px, rgba(27,42,74,0.06) 1px, transparent 0)",
      },
      backgroundSize: {
        'paper-grain': '18px 18px',
      },
    },
  },
  plugins: [],
};
