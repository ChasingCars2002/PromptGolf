/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Terminal-chic palette
        ink: '#0a0a0a',
        slate: '#111111',
        graphite: '#1a1a1a',
        bone: '#f5f5f4',
        muted: '#737373',
        // Golf Green accent
        fairway: {
          50: '#f0fdf4',
          100: '#dcfce7',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          DEFAULT: '#7BC96F',
        },
        flag: '#ef4444',
        sun: '#facc15',
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'fairway-glow': '0 0 0 1px rgba(123,201,111,0.4), 0 0 24px rgba(123,201,111,0.15)',
      },
      keyframes: {
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        celebrate: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05) rotate(-1deg)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        cursor: 'flicker 1.1s steps(2) infinite',
        celebrate: 'celebrate 600ms ease-out',
      },
    },
  },
  plugins: [],
};
