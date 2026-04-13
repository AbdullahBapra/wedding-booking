/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
         cinzel: ['Cinzel', 'serif'],
        script: ['Great Vibes', 'cursive'],
        philosopher: ['Philosopher', 'serif'],
        
      },
    },
  },
  plugins: [],
};
