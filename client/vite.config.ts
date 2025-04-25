import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'build',
    emptyOutDir: true,
  },
  server: {
    host: '0.0.0.0', // Allow access from external networks
    port: parseInt(process.env.VITE_CLIENT_PORT || '8080'), // Use env var or default
    strictPort: true,
    cors: true,
    allowedHosts: ['demo.liquoronline.ca','server'], // Add the allowed host here
    proxy: {
      '/api': {
        target: process.env.VITE_API_URL || 'http://localhost:8081',
        changeOrigin: true,
      },
      '/socket.io': {
        target: process.env.VITE_SOCKET_URL || 'http://localhost:8081',
        changeOrigin: true,
        ws: true,
      },
    }
  }
})
