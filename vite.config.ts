import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/swift': {
        target: 'https://www.swift.com.br',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/swift/, ''),
      },
    },
  },
})
