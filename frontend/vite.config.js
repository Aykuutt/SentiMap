import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Tek .env dosyası proje kökünde; /api istekleri geliştirmede Flask'a (8080) yönlendirilir.
// Derleme çıktısı backend/dist'e yazılır ve Flask tarafından tek sunucudan yayınlanır.
export default defineConfig({
  plugins: [react()],
  envDir: '..',
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  build: {
    outDir: '../backend/dist',
    emptyOutDir: true,
  },
})
