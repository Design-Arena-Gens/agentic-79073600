import type { Config } from 'tailwindcss'

export default {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6C5CE7',
          50: '#F1EFFE',
          100: '#E3DFFE',
          200: '#C8BFFD',
          300: '#AD9EFB',
          400: '#927EF9',
          500: '#6C5CE7',
          600: '#5346B5',
          700: '#3B3183',
          800: '#231C52',
          900: '#0B0821'
        }
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem'
      }
    },
  },
  plugins: [],
} satisfies Config
