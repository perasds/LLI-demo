import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172033',
      },
      boxShadow: {
        panel: '0 8px 24px rgb(18 38 63 / 4%)',
      },
    },
  },
  plugins: [],
}

export default config
