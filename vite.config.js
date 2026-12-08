import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // Na GitHub Pages beží aplikácia na adrese https://danko837.github.io/GymLog/,
  // preto produkčný režim (npm run build aj npm run preview) potrebuje základnú cestu
  // /GymLog/. Pri vývoji (npm run dev) stačí /.
  base: mode === 'production' ? '/GymLog/' : '/',
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}))
