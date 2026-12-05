import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // The proxy keeps web, bff and public images on one origin
  server: {
    port: 5173,
    proxy: {
      '/api': process.env.BFF_URL ?? 'http://localhost:8080',
      '/media/colima-public': {
        target: process.env.STORAGE_URL ?? 'http://localhost:8333',
        rewrite: (path) => path.replace(/^\/media/, ''),
      },
    },
  },
})
