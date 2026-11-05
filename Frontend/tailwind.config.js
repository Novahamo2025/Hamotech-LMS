/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#FEF2F2',
          100: '#FEE2E2',
          200: '#FECACA',
          300: '#FCA5A5',
          400: '#F87171',
          500: '#D92332', // Primary red
          600: '#A91624', // Dark red
          700: '#8A101C',
          800: '#680C14',
          900: '#4D080E',
          DEFAULT: '#D92332',
          dark: '#A91624',
        },
        surface: {
          bg: '#F7F8FA',
          card: '#FFFFFF',
          border: '#E5E7EB',
          muted: '#F1F3F6',
        },
        lms: {
          text: '#20242B',
          secondary: '#737B88',
          muted: '#9CA3AF',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        'card': '0 2px 8px -2px rgba(32, 36, 43, 0.06), 0 1px 4px -1px rgba(32, 36, 43, 0.04)',
        'elevated': '0 10px 25px -5px rgba(32, 36, 43, 0.08), 0 8px 10px -6px rgba(32, 36, 43, 0.04)',
      }
    },
  },
  plugins: [],
}
