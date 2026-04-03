import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Barlow Condensed', 'Impact', 'sans-serif'],
        body: ['DM Sans', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        // Rafael Rodrigues Imóveis — dark charcoal + orange
        'vm-orange': {
          50:  '#fff3ed',
          100: '#ffe4cc',
          200: '#ffc499',
          300: '#ff9a5c',
          400: '#f2620a',
          500: '#d9540a',
          DEFAULT: '#f2620a',
        },
        'vm-dark': {
          50:  '#303030',
          100: '#262626',
          200: '#1f1f1f',
          300: '#161616',
          DEFAULT: '#161616',
        },
        'vm-bg':      '#161616',
        'vm-surface': '#1f1f1f',
        'vm-border':  'rgba(255, 255, 255, 0.10)',
        'vm-text':    '#f0ece4',
        'vm-muted':   '#9e9990',
        'vm-faint':   '#555250',
      },
      borderRadius: {
        'sm': '0.375rem',
        'md': '0.5rem',
        'lg': '0.75rem',
        'xl': '1rem',
        '2xl': '1.5rem',
      },
      boxShadow: {
        'card': '0 1px 2px oklch(0.2 0.01 80 / 0.06), 0 4px 16px oklch(0.2 0.01 80 / 0.04)',
        'card-hover': '0 2px 4px oklch(0.2 0.01 80 / 0.08), 0 12px 32px oklch(0.2 0.01 80 / 0.07)',
        'modal': '0 8px 32px oklch(0.2 0.01 80 / 0.18)',
        'header': '0 1px 0 oklch(0.35 0.01 80 / 0.08)',
      },
    },
  },
  plugins: [],
};

export default config;
