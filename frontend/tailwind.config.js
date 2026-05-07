/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#7F77DD',
        'primary-light': '#EEEDFE',
        'primary-dark': '#26215C',
        surface: '#FFFFFF',
        surface2: '#F7F7F6',
        surface3: '#F0F0EE',
        text1: '#1A1A1A',
        text2: '#6B6B6B',
        text3: '#9B9B9B',
        border: '#E5E5E3',
        positive: '#1D9E75',
        negative: '#D85A30',
        amber: '#BA7517',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      fontSize: {
        base: '13px',
      },
      borderRadius: {
        card: '8px',
        panel: '12px',
      }
    }
  },
  plugins: []
}
