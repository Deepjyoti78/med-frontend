import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Development server proxy: forward /api requests to the backend
  // running on localhost:9005. This avoids CORS and lets the front-end
  // call '/api/...' directly during development.
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:9005',
        changeOrigin: true,
        secure: false,
        // no rewrite necessary here because we keep the /api prefix
      }
    }
  }
})
