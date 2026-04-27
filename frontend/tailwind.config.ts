import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './hooks/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        synapse: {
          black:   '#04060F',
          navy:    '#080E24',
          panel:   '#0D1530',
          cyan:    '#00D4FF',
          'cyan-dim': '#007A99',
          violet:  '#7B2FBE',
          red:     '#FF3D71',
          gold:    '#FFB800',
          glass:   'rgba(13,21,48,0.6)',
        },
      },
      fontFamily: {
        display: ['Chakra Petch', 'monospace'],
        body:    ['DM Sans', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'pulse-slow':   'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'spin-slow':    'spin 8s linear infinite',
        'float':        'float 6s ease-in-out infinite',
        'scan':         'scan 2s linear infinite',
        'glow-pulse':   'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%':     { transform: 'translateY(-12px)' },
        },
        scan: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(400%)' },
        },
        glowPulse: {
          '0%,100%': { boxShadow: '0 0 10px #00D4FF40, 0 0 30px #00D4FF20' },
          '50%':     { boxShadow: '0 0 20px #00D4FF80, 0 0 60px #00D4FF40' },
        },
      },
    },
  },
  plugins: [],
}
export default config
