import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './pages/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#C740A8',
          dark: '#8E2F8C',
          light: '#F0E6FF'
        },
        roseHot: '#FF6B9D',
        purpleLux: '#C740A8',
        mint: '#2ECC71',
        blueDeep: '#1A73E8',
        orangeSoft: '#FF8C42',
        grayElegant: '#3F3F3F',
        backgroundPremium: '#FAFAFA',
      },
      fontFamily: {
        sans: ['var(--font-poppins)', 'var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['var(--font-playfair)', 'serif']
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(90deg, #FF6B9D 0%, #C740A8 100%)',
        'soft-gradient': 'linear-gradient(180deg, #FFF5F9 0%, #F0E6FF 100%)',
        'energy-gradient': 'linear-gradient(90deg, #FF6B9D 0%, #FF8C42 100%)',
        'calm-gradient': 'linear-gradient(90deg, #E0F2FF 0%, #F0E6FF 100%)',
        'attention-gradient': 'linear-gradient(90deg, #FFF5E6 0%, #FFE6F0 100%)'
      },
      boxShadow: {
        soft: '0 8px 20px rgba(199, 64, 168, 0.08)'
      }
    }
  },
  plugins: []
}

export default config