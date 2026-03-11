import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy API calls so you never hit CORS issues in dev
    proxy: {
      '/dashboard': 'http://localhost:8000',
      '/upload':    'http://localhost:8000',
    }
  }
})