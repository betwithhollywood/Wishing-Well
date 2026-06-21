/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        well: {
          dark: '#0a1a2f',
          deep: '#0f2942',
          stone: '#3d4a52',
          stonelight: '#5c6b73',
          coin: '#d4af37',
          coinlight: '#f0d878',
          water: '#1e5f74',
          waterlight: '#2d7d96',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
      },
      keyframes: {
        'coin-drop': {
          '0%': { transform: 'translateY(-40px) rotate(0deg) scale(1)', opacity: '1' },
          '60%': { transform: 'translateY(120px) rotate(360deg) scale(0.85)', opacity: '1' },
          '100%': { transform: 'translateY(160px) rotate(420deg) scale(0.3)', opacity: '0' },
        },
        ripple: {
          '0%': { transform: 'scale(0)', opacity: '0.8' },
          '100%': { transform: 'scale(4)', opacity: '0' },
        },
        sparkle: {
          '0%, 100%': { opacity: '0.3', transform: 'scale(0.8)' },
          '50%': { opacity: '1', transform: 'scale(1.2)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'coin-drop': 'coin-drop 1.1s ease-in forwards',
        ripple: 'ripple 1.8s ease-out forwards',
        sparkle: 'sparkle 2.4s ease-in-out infinite',
        'fade-up': 'fade-up 0.5s ease-out forwards',
      },
    },
  },
  plugins: [],
}
