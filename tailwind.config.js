/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#dce3ec',
          200: '#b9c7da',
          300: '#8ba3c1',
          400: '#5d7ea5',
          500: '#3b5d84',
          600: '#2d4768',
          700: '#243852',
          800: '#1c2a3d',
          900: '#141e2d',
          950: '#0d1420',
        },
        teal: {
          50: '#effcfb',
          100: '#d7f7f4',
          200: '#b0eeea',
          300: '#7adfd9',
          400: '#3fc7c4',
          500: '#22aca9',
          600: '#188a89',
          700: '#176e6e',
          800: '#175859',
          900: '#174a4a',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 24, 40, 0.04), 0 4px 16px rgba(16, 24, 40, 0.05)',
        'card-hover': '0 2px 4px rgba(16, 24, 40, 0.06), 0 8px 24px rgba(16, 24, 40, 0.09)',
      },
    },
  },
  plugins: [],
};
