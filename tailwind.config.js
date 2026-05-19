module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './screens/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        calm: {
          blue: '#D0E8FF',
          green: '#C6EEE0',
          purple: '#E2D8F8',
          orange: '#FFE0CC',
        },
      },
    },
  },
  plugins: [],
};
