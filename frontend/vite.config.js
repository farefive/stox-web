import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// In development, requests to /api/... are forwarded to the PHP server
// (php -S localhost:8000 -t backend), so the browser sees one origin and
// no CORS setup is needed.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/controllers'),
      },
    },
  },
})
