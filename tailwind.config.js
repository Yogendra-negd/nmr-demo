/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary navy — derived from the NMC header/sidebar colour
        navy: {
          50: '#eef2f8',
          100: '#d6e0ee',
          200: '#aec1dd',
          300: '#85a2cb',
          400: '#5d83ba',
          500: '#3a649e',
          600: '#284e80',
          700: '#1f3d68',
          800: '#172e4f',
          900: '#101f37',
          950: '#0a1422',
        },
        // Accent orange — derived from the Login/Register CTA colour
        accent: {
          50: '#fef3ec',
          100: '#fde2cd',
          200: '#fac49b',
          300: '#f6a268',
          400: '#f08643',
          500: '#e2691e',
          600: '#c25316',
          700: '#9c4112',
          800: '#7a3411',
          900: '#5e2a11',
        },
        // Soft peach surface used on the NMC hero band
        peach: {
          50: '#fff8f3',
          100: '#fdebe0',
          200: '#fad9c8',
        },
      },
      fontFamily: {
        display: ['Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(16, 31, 55, 0.06), 0 1px 6px -1px rgba(16, 31, 55, 0.08)',
      },
    },
  },
  plugins: [],
};
