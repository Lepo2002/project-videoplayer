import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#21808D',
          hover: '#1D7480',
          active: '#1A6873',
        },
        background: '#FCFCF9',
        surface: '#FFFFFE',
      },
    },
  },
  plugins: [],
};

export default config;
