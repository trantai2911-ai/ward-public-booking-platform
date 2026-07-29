import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          navy: '#0f2942',
          'navy-dark': '#0a1b2d',
          'navy-light': '#163a5c',
        },
        emerald: {
          DEFAULT: '#10b981',
          dark: '#059669',
        },
        gold: {
          DEFAULT: '#f59e0b',
          hover: '#d97706',
        },
        crimson: {
          DEFAULT: '#dc2626',
          dark: '#991b1b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Outfit', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
