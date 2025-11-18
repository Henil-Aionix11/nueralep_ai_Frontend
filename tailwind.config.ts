import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f7fa',
          100: '#eaeef4',
          200: '#d5dde8',
          300: '#b3c1d4',
          400: '#8a9ebc',
          500: '#6b7fa6',
          600: '#56668e',
          700: '#465374',
          800: '#3d4762',
          900: '#363e53',
        },
        gray: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        },
        accent: {
          green: '#22c55e',
          orange: '#f97316',
          red: '#ef4444',
          blue: '#3b82f6',
        },
        background: {
          main: '#f9fafb',
          card: '#ffffff',
          sidebar: '#1f2937',
        },
      },
    },
  },
  plugins: [],
};

export default config;
