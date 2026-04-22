/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    container: { center: true, padding: '2rem' },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
        secondary: { DEFAULT: 'hsl(var(--secondary))', foreground: 'hsl(var(--secondary-foreground))' },
        destructive: { DEFAULT: 'hsl(var(--destructive))', foreground: 'hsl(var(--destructive-foreground))' },
        muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
        accent: { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
        popover: { DEFAULT: 'hsl(var(--popover))', foreground: 'hsl(var(--popover-foreground))' },
        card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
        joy: {
          pink: {
            50:  '#FFF0F3',
            100: '#FFE0E6',
            200: '#FFBFCC',
            300: '#FF99B1',
            400: '#FF7F9B',
            500: '#FF6B8A',
            600: '#F04A6E',
          },
          yellow: {
            50:  '#FFFBEB',
            100: '#FFF3C4',
            200: '#FFE580',
            300: '#FFD84D',
            400: '#F5C844',
            500: '#E6B22E',
          },
          coral:    '#FF7F6F',
          lavender: '#C8A4E8',
          sky:      '#7FC8F2',
          gold:     '#F5C844',
          cream:    '#FFF8F0',
        },
        ink: {
          900: '#2A1F35',
          700: '#4A3C5C',
          500: '#6B5E7C',
          300: '#B8ABC5',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans:    ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-joy':    'linear-gradient(135deg, #FF99B1 0%, #FFD84D 100%)',
        'gradient-sunset': 'linear-gradient(135deg, #FF6B8A 0%, #F5C844 100%)',
        'gradient-soft':   'linear-gradient(135deg, #FFE0E6 0%, #FFF3C4 50%, #FFE0E6 100%)',
      },
      animation: {
        'fade-in':     'fade-in 0.25s ease-out',
        'bounce-slow': 'bounce-slow 3s ease-in-out infinite',
        'wobble':      'wobble 2s ease-in-out infinite',
        'sparkle':     'sparkle 2s ease-in-out infinite',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'bounce-slow': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        'wobble': {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '25%':      { transform: 'rotate(-5deg)' },
          '75%':      { transform: 'rotate(5deg)' },
        },
        'sparkle': {
          '0%, 100%': { opacity: '0.3', transform: 'scale(0.8)' },
          '50%':      { opacity: '1',   transform: 'scale(1.2)' },
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
}
