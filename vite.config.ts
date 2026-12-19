import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  base: '/',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'vendor';
          }
          if (
            id.includes('node_modules/d3') ||
            id.includes('node_modules/topojson') ||
            id.includes('node_modules/world-atlas') ||
            id.includes('src/data/countries-110m.json')
          ) {
            return 'd3';
          }
          if (id.includes('src/data/frameworksData')) {
            return 'frameworks-data';
          }
          if (id.includes('src/data/countryStatsData')) {
            return 'stats-data';
          }
        },
      },
    },
  },
})
