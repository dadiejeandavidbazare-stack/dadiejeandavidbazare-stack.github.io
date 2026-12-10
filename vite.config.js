import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Site utilisateur GitHub Pages (<user>.github.io) : servi à la racine → base '/'
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/') ) return 'three'
          if (id.includes('@react-three')) return 'r3f'
          if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) return 'scroll'
          if (id.includes('framer-motion') || id.includes('motion-dom') || id.includes('motion-utils')) return 'motion'
        },
      },
    },
  },
})
