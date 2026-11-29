/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        offWhite: '#F5F3F4',
        moodyBlack: '#0B090A',
        deepCharcoal: '#161A1D',
        borderSoft: '#D3D3D3',
        crimson: '#BA181B',
        crimsonBright: '#E5383B',
        crimsonDeep: '#A4161A',
        crimsonDark: '#660708',
        mutedWarm: '#6B6B6B',
        warmTaupe: '#B1A7A6',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Syncopate', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card-center': '0 28px 64px -20px rgba(11, 9, 10, 0.16), 0 8px 24px -8px rgba(11, 9, 10, 0.08)',
        'card-side': '0 14px 34px -16px rgba(11, 9, 10, 0.1)',
      },
    },
  },
  plugins: [],
};
