import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      // Permet d'afficher les photos/fichiers uploadés servis par Django
      '/media': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})