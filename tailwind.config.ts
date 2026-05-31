import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:      '#090909',
        card:    '#111111',
        card2:   '#181818',
        border:  '#202020',
        accent:  '#ff9f45',
        orange:  '#ff9f45',
        blue:    '#47c8ff',
        muted:   '#5a5a5a',
        dimmed:  '#2e2e2e',
        danger:  '#ff4444',
        success: '#22c55e',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
