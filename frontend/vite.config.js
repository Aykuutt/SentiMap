import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Paylaşım önizlemesi (Open Graph) görselleri tam adres ister: index.html'deki %SITE_URL%,
// .env'deki VITE_SITE_URL ile doldurulur (örn. https://mekanly.app). Boşsa göreli adres kalır.
const siteUrl = (mode) => {
  const url = loadEnv(mode, '..', 'VITE_').VITE_SITE_URL || ''
  return url.trim().replace(/\/+$/, '')
}

// Tek .env dosyası proje kökünde; /api istekleri geliştirmede Flask'a (8080) yönlendirilir.
// Derleme çıktısı backend/dist'e yazılır ve Flask tarafından tek sunucudan yayınlanır.
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl(mode)) },
  ],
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
}))
