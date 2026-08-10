/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#04060b',
          900: '#05070d',
          850: '#070a12',
          800: '#0a0e18',
          750: '#0d1320',
          700: '#111827',
          600: '#1a2235',
        },
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        accent: {
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
        },
        success: { 400: '#34d399', 500: '#10b981', 600: '#059669' },
        warning: { 400: '#fbbf24', 500: '#f59e0b' },
        error: { 400: '#f87171', 500: '#ef4444', 600: '#dc2626' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
      backgroundImage: {
        'grid-faint':
          'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
        'radial-glow': 'radial-gradient(60% 60% at 50% 0%, rgba(56,189,248,0.18), transparent 70%)',
        'aurora': 'radial-gradient(40% 50% at 20% 30%, rgba(59,130,246,0.20), transparent 60%), radial-gradient(40% 50% at 80% 20%, rgba(14,165,233,0.16), transparent 60%), radial-gradient(50% 60% at 60% 80%, rgba(16,185,129,0.10), transparent 60%)',
      },
      backgroundSize: {
        grid: '64px 64px',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out both',
        'fade-in-up': 'fadeInUp 0.7s cubic-bezier(0.16,1,0.3,1) both',
        'fade-in-down': 'fadeInDown 0.7s cubic-bezier(0.16,1,0.3,1) both',
        'scale-in': 'scaleIn 0.6s cubic-bezier(0.16,1,0.3,1) both',
        'float': 'float 8s ease-in-out infinite',
        'float-slow': 'float 14s ease-in-out infinite',
        'spin-slow': 'spin 24s linear infinite',
        'pulse-glow': 'pulseGlow 4s ease-in-out infinite',
        'twinkle': 'twinkle 5s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
        'orbit': 'orbit 20s linear infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        fadeInUp: { '0%': { opacity: '0', transform: 'translateY(24px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        fadeInDown: { '0%': { opacity: '0', transform: 'translateY(-24px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        scaleIn: { '0%': { opacity: '0', transform: 'scale(0.96)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-18px)' } },
        pulseGlow: { '0%,100%': { opacity: '0.5' }, '50%': { opacity: '1' } },
        twinkle: { '0%,100%': { opacity: '0.2' }, '50%': { opacity: '1' } },
        shimmer: { '0%': { backgroundPosition: '-1000px 0' }, '100%': { backgroundPosition: '1000px 0' } },
        orbit: { '0%': { transform: 'rotate(0deg) translateX(0) rotate(0deg)' }, '100%': { transform: 'rotate(360deg) translateX(0) rotate(-360deg)' } },
      },
    },
  },
  plugins: [],
};
