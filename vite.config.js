import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Big libraries get their own files so they cache across deploys
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/node_modules\/(@firebase|firebase)\//.test(id)) return 'firebase'
          if (/node_modules\/(gsap|@gsap)\//.test(id)) return 'gsap'
          if (/node_modules\/(motion|motion-dom|motion-utils|framer-motion)\//.test(id)) return 'motion'
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react'
        },
      },
    },
  },
})
