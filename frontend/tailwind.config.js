/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        rv: {
          bg:      '#080c18',
          surface: '#0d1225',
          panel:   '#111827',
          border:  '#1e2d4a',
          blue:    '#2563eb',
          accent:  '#3b82f6',
          cyan:    '#06b6d4',
          green:   '#10b981',
          amber:   '#f59e0b',
          red:     '#ef4444',
          text:    '#f1f5f9',
          muted:   '#64748b',
          dim:     '#334155',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'spin-cw':  { to: { transform: 'rotate(360deg)' } },
        'spin-ccw': { to: { transform: 'rotate(-360deg)' } },
        blink: { '0%,100%': { opacity:'1' }, '50%': { opacity:'0.2' } },
        fadeup: { from: { opacity:'0', transform:'translateY(12px)' }, to: { opacity:'1', transform:'translateY(0)' } },
        shimmer: { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
      },
      animation: {
        'spin-cw':  'spin-cw 2.5s linear infinite',
        'spin-ccw': 'spin-ccw 1.8s linear infinite',
        blink:  'blink 2s ease-in-out infinite',
        fadeup: 'fadeup 0.4s ease both',
        shimmer: 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
}
