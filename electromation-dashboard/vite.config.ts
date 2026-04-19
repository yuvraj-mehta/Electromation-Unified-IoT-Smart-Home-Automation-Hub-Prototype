import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',  // force IPv4 wildcard — fixes "refused to connect" on macOS
    port: 5173,
    fs: {
      allow: ['..'],
    },
  },
})
