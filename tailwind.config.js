/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF8F5',
        parchment: '#EFEBE4',
        linen: '#F5F2EC',
        stone: {
          border: '#E5DFD5',
          muted: '#736C64',
          soft: '#9C948A',
        },
        espresso: {
          DEFAULT: '#171513',
          deep: '#100E0C',
          soft: '#2C2824',
        },
        brass: {
          DEFAULT: '#8C6B48',
          light: '#B3936E',
          dark: '#694E32',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      letterSpacing: {
        maison: '0.26em',
        label: '0.18em',
        wide: '0.12em',
      },
      transitionTimingFunction: {
        luxury: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        slideInRight: 'slideInRight 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        scaleIn: 'scaleIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
    },
  },
  plugins: [],
};
