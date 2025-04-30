import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default ({ mode }: { mode: string }) => {
  // Load env file based on `mode` in the current directory.
  // Set the third parameter to '' to load all env regardless of the `VITE_` prefix.
  const env = loadEnv(mode, process.cwd(), '')

  return defineConfig({
    plugins: [react()],
    build: {
      outDir: 'build',
      emptyOutDir: true,
    },
    server: {
      host: '0.0.0.0', // Allow access from external networks
      port: parseInt(env.VITE_CLIENT_PORT || '8080'), // Use env var or default
      strictPort: true,
      cors: true,
      allowedHosts: ['demo.liquoronline.ca'], // Add the allowed host here
      proxy: {
        '/api': {
          target: env.VITE_API_URL || 'http://localhost:8081',
          changeOrigin: true,
        },
        '/socket.io': {
          target: env.VITE_SOCKET_URL || 'http://localhost:8081',
          changeOrigin: true,
          ws: true,
        },
      }
    }
  })
}
