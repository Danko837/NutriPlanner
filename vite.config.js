import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  // Relatívne cesty k súborom ('./assets/...'): build funguje na akejkoľvek adrese,
  // napr. https://danko837.github.io/<názov-repa>/ na GitHub Pages aj lokálne.
  // Dá sa to vďaka hash histórii v routeri (adresy stránok sú za znakom #).
  base: './',
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
