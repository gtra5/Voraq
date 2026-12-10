import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    rolldownOptions: {
      output: {
        // Big libraries get their own files. They change rarely, so a returning visitor keeps them in the
        // browser cache across your deploys instead of downloading them again with every small code change.
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'motion-vendor', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/, priority: 20 },
            { name: 'phone-vendor', test: /node_modules[\\/](libphonenumber-js|country-flag-icons|react-phone-number-input|input-format)[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
})
