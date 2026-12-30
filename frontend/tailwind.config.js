/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#f3f5f1',
        ink: '#193b35',
        brand: { 50: '#e8f3eb', 100: '#d5e9db', 500: '#367b64', 600: '#26634f', 700: '#1d4e40', 900: '#173b31' }
      },
      fontFamily: { sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'] },
      boxShadow: { card: '0 2px 12px rgba(25, 59, 53, .045)' }
    }
  },
  plugins: []
};
